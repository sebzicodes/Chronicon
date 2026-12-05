// Server side of the "listed" gate: loads a document with firebase-admin
// (never trusting text sent by the browser), runs the word filter and
// rating rules (lib/moderation/publishing.ts decide()), and writes `listed`
// + `moderation`. Used by POST /api/moderation/publish and by
// scripts/backfill-moderation.ts, so: relative imports only, and the
// Firestore instance is passed in.

import { createHash } from "node:crypto"

import {
  FieldValue,
  type DocumentReference,
  type Firestore,
} from "firebase-admin/firestore"

import { DAY, HOUR, takeSlot } from "./limits.ts"
import { fingerprintText, type ContentKind } from "../moderation/extract.ts"
import {
  DUNGEON_ENTRY_COLLECTIONS,
  PUBLISHABLE,
  decide,
  readModeration,
  readRating,
  type PublishDecision,
  type PublishableKind,
} from "../moderation/publishing.ts"

export type PublishRequest = {
  kind: PublishableKind
  /** Doc id; for "dungeon-entry": "{dungeonId}/{collection}/{entryId}". */
  id: string
  /** Also switch it to Public if it passes (the owner picked Public). */
  makePublic?: boolean
}

export type PublishOutcome =
  | { ok: true; decision: PublishDecision; hiddenEntries: number }
  | { ok: false; status: number; error: string }

export function sha256(text: string) {
  return createHash("sha256").update(text).digest("hex")
}

type Target = {
  ref: DocumentReference
  kind: ContentKind
  ownerUid: string
  visibilityField: string
  data: Record<string, unknown>
}

async function resolve(
  db: Firestore,
  kind: PublishableKind,
  id: string
): Promise<Target | null> {
  if (kind === "dungeon-entry") {
    const [dungeonId, sub, entryId, ...rest] = id.split("/")
    if (
      !dungeonId ||
      !entryId ||
      rest.length ||
      !DUNGEON_ENTRY_COLLECTIONS.includes(sub as never)
    )
      return null
    const [dungeon, entry] = await Promise.all([
      db.doc(`dungeons/${dungeonId}`).get(),
      db.doc(`dungeons/${dungeonId}/${sub}/${entryId}`).get(),
    ])
    if (!dungeon.exists || !entry.exists) return null
    return {
      ref: entry.ref,
      kind: "dungeon-entry",
      ownerUid: String(dungeon.get("master") ?? ""),
      visibilityField: "visibility",
      data: entry.data() ?? {},
    }
  }
  const info = PUBLISHABLE[kind]
  if (!info || !id || id.includes("/")) return null
  const snap = await db.doc(`${info.collection}/${id}`).get()
  if (!snap.exists) return null
  return {
    ref: snap.ref,
    kind,
    ownerUid: String(snap.get(info.ownerField) ?? ""),
    visibilityField: info.visibilityField,
    data: snap.data() ?? {},
  }
}

/** Checks one doc and writes the result. */
/** Returned instead of a decision when the daily new-listing limit is hit. */
const LIMITED = "limited" as const

/**
 * Checks one doc and writes the result. `allowNewListing` (the route's
 * daily limit) is asked only the first time something would be listed;
 * when it says no, nothing is written, so it's tried again later.
 */
async function checkAndWrite(
  target: Target,
  makePublic: boolean,
  allowNewListing?: () => Promise<boolean>
) {
  const { data } = target
  const text = fingerprintText(target.kind, data)
  const hash = sha256(text)
  const previous = readModeration(data.moderation)
  const wantsPublic = makePublic || data[target.visibilityField] === "public"
  const decision = decide({
    text,
    // Dungeon entries follow their dungeon's rating (checked with it).
    rating:
      target.kind === "dungeon-entry" ? "general" : readRating(data.rating),
    wantsPublic,
    hold: previous?.hold === true,
    removed: previous?.status === "removed",
  })
  const firstListedAt = (data.moderation as Record<string, unknown> | undefined)
    ?.firstListedAt
  if (
    decision.listed &&
    !firstListedAt &&
    allowNewListing &&
    !(await allowNewListing())
  )
    return LIMITED
  await target.ref.update({
    listed: decision.listed,
    moderation: {
      status: decision.status,
      reasons: decision.reasons,
      watch: decision.watch,
      // Queryable flag for the admin console's Watch tab.
      watched: decision.listed && decision.watch.length > 0,
      contentHash: hash,
      hold: previous?.hold === true,
      checkedAt: FieldValue.serverTimestamp(),
      // When it was first listed (the daily limit counts new listings).
      firstListedAt:
        firstListedAt ??
        (decision.listed ? FieldValue.serverTimestamp() : null),
    },
    ...(makePublic && decision.listed
      ? { [target.visibilityField]: "public" }
      : {}),
  })
  return decision
}

/**
 * Runs the gate for one document. `uid` must own it (or run the dungeon,
 * for a dungeon entry); pass `asAdmin` from trusted scripts to skip that.
 * Publishing a dungeon also checks its Public entries.
 */
export async function publishDocument(
  db: Firestore,
  request: PublishRequest,
  {
    uid,
    asAdmin = false,
    allowNewListing,
  }: {
    uid?: string
    asAdmin?: boolean
    /** Daily limit on new public things (the route passes it). */
    allowNewListing?: () => Promise<boolean>
  }
): Promise<PublishOutcome> {
  const target = await resolve(db, request.kind, request.id)
  if (!target) return { ok: false, status: 404, error: "That doesn't exist." }
  if (!asAdmin && target.ownerUid !== uid)
    return { ok: false, status: 403, error: "Only its owner can publish it." }

  const decision = await checkAndWrite(
    target,
    request.makePublic === true,
    allowNewListing
  )
  if (decision === LIMITED)
    return {
      ok: false,
      status: 429,
      error: `You've made ${NEW_PUBLIC_PER_DAY} things public today. It'll go public when you come back tomorrow.`,
    }

  let hiddenEntries = 0
  if (request.kind === "dungeons") {
    for (const sub of DUNGEON_ENTRY_COLLECTIONS) {
      const entries = await target.ref
        .collection(sub)
        .where("visibility", "==", "public")
        .get()
      for (const entry of entries.docs) {
        const result = await checkAndWrite(
          {
            ref: entry.ref,
            kind: "dungeon-entry",
            ownerUid: target.ownerUid,
            visibilityField: "visibility",
            data: entry.data(),
          },
          false
        )
        if (result === LIMITED || !result.listed) hiddenEntries++
      }
    }
  }
  return { ok: true, decision, hiddenEntries }
}

/** New public things (first listings) one account may make per day. */
export const NEW_PUBLIC_PER_DAY = 20

/** Counts a first listing against the daily limit. */
export function takeNewPublicSlot(db: Firestore, uid: string) {
  return takeSlot(db, uid, "new-public", NEW_PUBLIC_PER_DAY, DAY)
}

/** How many publishes one account may run per hour. */
export const PUBLISH_LIMIT_PER_HOUR = 30

/**
 * Counts a publish against the hourly limit (rateLimits/{uid}_publish,
 * server-only). False when the limit is reached.
 */
export function takePublishSlot(db: Firestore, uid: string) {
  return takeSlot(db, uid, "publish", PUBLISH_LIMIT_PER_HOUR, HOUR)
}

/**
 * Whether the account may publish at all (accountStatus/{uid}, server-only,
 * written by the admin console): suspended accounts and those with too many
 * strikes can't.
 */
export async function publishingBlocked(db: Firestore, uid: string) {
  const snap = await db.doc(`accountStatus/${uid}`).get()
  if (!snap.exists) return null
  if (snap.get("suspended") === true)
    return "This account is suspended, so it can't publish."
  if (
    snap.get("publishBlocked") === true ||
    Number(snap.get("strikes") ?? 0) >= 3
  )
    return "This account can't publish public content right now."
  return null
}
