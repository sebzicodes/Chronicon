// The admin console's server side (/admin/moderation,
// documentation/moderation.md "Admin console"): the queue of reported and
// flagged things, the watch list, the audit log, and the actions. Every
// action is written to auditLog with who, what, when and why.

import { FieldValue, type Firestore } from "firebase-admin/firestore"

import { extractText, type ContentKind } from "../moderation/extract.ts"
import { PUBLISHABLE } from "../moderation/publishing.ts"
import type { ReportKind } from "../moderation/reports.ts"
import { syncDirectoryEntry } from "./clean-fields.ts"
import { notifyModerators } from "./notify.ts"
import { pathKey } from "./reports.ts"

/** What a path points at (decides how it's hidden and restored). */
export function kindOfPath(path: string): ReportKind | null {
  const parts = path.split("/")
  if (parts.length === 2 && parts[0] === "users") return "profile"
  if (parts.length === 2 && parts[0] === "handles") return "photo"
  if (parts.length === 4 && parts[0] === "collectives" && parts[2] === "posts")
    return "post"
  if (parts.length === 4 && parts[0] === "chats" && parts[2] === "messages")
    return "message"
  if (parts.length === 4 && parts[0] === "dungeons") return "dungeon-entry"
  if (
    parts.length === 2 &&
    Object.values(PUBLISHABLE).some((i) => i.collection === parts[0])
  )
    return "content"
  return null
}

const OWNER_FIELD: Record<string, string> = Object.fromEntries(
  Object.values(PUBLISHABLE).map((i) => [i.collection, i.ownerField])
)

export type QueueItem = {
  path: string
  kind: ReportKind
  owner: string
  /** Report reasons (or the filter's matched words). */
  reasons: string[]
  reporters: number
  minorSafety: boolean
  notes: string[]
  latest: number
  /** Where it came from: people's reports, or the word filter. */
  source: "reports" | "filter"
  title: string
  text: string
  /** A held profile picture (data URL), to look at. */
  image: string | null
  /** Its current state, e.g. "hidden, waiting for you". */
  state: string
}

function millis(value: unknown) {
  return value && typeof value === "object" && "toMillis" in value
    ? (value as { toMillis: () => number }).toMillis()
    : 0
}

/** Title + text of whatever's at the path (live or held), for review. */
async function preview(db: Firestore, path: string, kind: ReportKind) {
  const held = await db.doc(`heldContent/${pathKey(path)}`).get()
  const live = await db.doc(path).get()
  const data = (held.exists ? held.get("data") : live.data()) ?? {}
  if (kind === "photo")
    return {
      title: "Profile picture",
      text: "",
      image: typeof data.photo === "string" ? data.photo : null,
      state: held.exists ? "taken down, waiting for you" : "still showing",
    }
  if (kind === "profile") {
    const user = live.data() ?? {}
    return {
      title: `@${user.username ?? "?"}`,
      text: [user.bio, ...(user.tags ?? []), ...(user.links ?? [])]
        .filter(Boolean)
        .join("\n"),
      image: null,
      state: "profile",
    }
  }
  const status = live.get("moderation.status")
  return {
    title: String(data.name ?? data.title ?? kind),
    text: extractText(kind as ContentKind, data).slice(0, 1500),
    image: null,
    state: held.exists
      ? "moved out of view, waiting for you"
      : live.exists
        ? `${status ?? "unchecked"}${live.get("listed") ? ", listed" : ", not listed"}`
        : "deleted",
  }
}

/** Reported things (open reports) and filter-flagged content, worst first. */
export async function moderationQueue(db: Firestore): Promise<QueueItem[]> {
  const byPath = new Map<string, QueueItem>()
  const reports = await db.collection("reports").limit(1000).get()
  for (const r of reports.docs) {
    if ((r.get("status") ?? "open") !== "open") continue
    const path = String(r.get("path"))
    const kind = kindOfPath(path)
    if (!kind) continue
    const item = byPath.get(path) ?? {
      path,
      kind,
      owner: String(r.get("owner") ?? ""),
      reasons: [],
      reporters: 0,
      minorSafety: false,
      notes: [],
      latest: 0,
      source: "reports" as const,
      title: "",
      text: "",
      image: null,
      state: "",
    }
    item.reporters++
    const reason = String(r.get("reason"))
    if (!item.reasons.includes(reason)) item.reasons.push(reason)
    if (reason === "minor-safety") item.minorSafety = true
    const note = String(r.get("note") ?? "")
    if (note) item.notes.push(note)
    item.latest = Math.max(item.latest, millis(r.get("createdAt")))
    byPath.set(path, item)
  }
  // Flagged by the word filter (slurs) or held, without open reports.
  for (const info of Object.values(PUBLISHABLE)) {
    const flagged = await db
      .collection(info.collection)
      .where("moderation.status", "==", "flagged")
      .limit(100)
      .get()
    for (const d of flagged.docs) {
      const path = d.ref.path
      if (byPath.has(path)) continue
      byPath.set(path, {
        path,
        kind: "content",
        owner: String(d.get(info.ownerField) ?? ""),
        reasons: (d.get("moderation.reasons") ?? []).map(String),
        reporters: 0,
        minorSafety: false,
        notes: [],
        latest: millis(d.get("moderation.checkedAt")),
        source: "filter",
        title: "",
        text: "",
        image: null,
        state: "",
      })
    }
  }
  const items = [...byPath.values()]
  await Promise.all(
    items.map(async (item) =>
      Object.assign(item, await preview(db, item.path, item.kind))
    )
  )
  return items.sort(
    (a, b) =>
      Number(b.minorSafety) - Number(a.minorSafety) ||
      b.reporters - a.reporters ||
      b.latest - a.latest
  )
}

/** Listed things with watch-list words: low priority, just to glance at. */
export async function watchList(db: Firestore) {
  const out: {
    path: string
    owner: string
    title: string
    watch: string[]
  }[] = []
  for (const info of Object.values(PUBLISHABLE)) {
    const snap = await db
      .collection(info.collection)
      .where("moderation.watched", "==", true)
      .limit(100)
      .get()
    for (const d of snap.docs)
      out.push({
        path: d.ref.path,
        owner: String(d.get(info.ownerField) ?? ""),
        title: String(d.get("name") ?? d.get("title") ?? d.id),
        watch: (d.get("moderation.watch") ?? []).map(String),
      })
  }
  return out
}

export async function auditLog(db: Firestore) {
  const snap = await db
    .collection("auditLog")
    .orderBy("at", "desc")
    .limit(100)
    .get()
  return snap.docs.map((d) => ({
    id: d.id,
    admin: String(d.get("admin")),
    action: String(d.get("action")),
    path: String(d.get("path") ?? ""),
    owner: String(d.get("owner") ?? ""),
    why: String(d.get("why") ?? ""),
    at: millis(d.get("at")),
  }))
}

export type AdminAction =
  | "approve"
  | "keep-unlisted"
  | "remove"
  | "warn"
  | "suspend"
  | "unsuspend"
  | "child-safety"

export const ADMIN_ACTIONS: AdminAction[] = [
  "approve",
  "keep-unlisted",
  "remove",
  "warn",
  "suspend",
  "unsuspend",
  "child-safety",
]

/** Strikes before an account can't publish (lib/server/publish.ts). */
export const STRIKES_TO_BLOCK = 3

async function resolveReports(db: Firestore, path: string, resolution: string) {
  const open = await db.collection("reports").where("path", "==", path).get()
  await Promise.all(
    open.docs.map((d) =>
      d.ref.update({
        status: "resolved",
        resolution,
        resolvedAt: FieldValue.serverTimestamp(),
      })
    )
  )
}

async function ownerOf(db: Firestore, path: string, kind: ReportKind) {
  if (kind === "profile" || kind === "photo") return path.split("/")[1]
  const held = await db.doc(`heldContent/${pathKey(path)}`).get()
  if (held.exists) return String(held.get("owner") ?? "")
  const live = await db.doc(path).get()
  if (kind === "post" || kind === "message")
    return String(live.get("from") ?? "")
  if (kind === "dungeon-entry")
    return String(
      (await db.doc(`dungeons/${path.split("/")[1]}`).get()).get("master") ?? ""
    )
  return String(live.get(OWNER_FIELD[path.split("/")[0]] ?? "owner") ?? "")
}

async function tellUser(db: Firestore, uid: string, text: string) {
  if (!uid) return
  await db.collection(`users/${uid}/inbox`).add({
    type: "message",
    fromUid: "chronicon",
    fromName: "Chronicon moderation",
    text: text.slice(0, 1000),
    read: false,
    createdAt: FieldValue.serverTimestamp(),
  })
}

/** Carries out an admin action and logs it. */
export async function runAdminAction(
  db: Firestore,
  admin: string,
  input: { action: AdminAction; path: string; why: string; owner?: string }
) {
  const { action, path, why } = input
  const kind = path ? kindOfPath(path) : null
  if (path && !kind) throw new Error("That path can't be moderated.")
  const owner =
    input.owner || (path && kind ? await ownerOf(db, path, kind) : "")
  const status = db.doc(`accountStatus/${owner || "_"}`)
  const heldRef = db.doc(`heldContent/${pathKey(path || "_")}`)
  const held = path ? await heldRef.get() : null
  const live = path ? db.doc(path) : null

  if (action === "approve" && path && kind && live) {
    if (kind === "content" || kind === "dungeon-entry") {
      const snap = await live.get()
      const field = path.startsWith("collectives/") ? "privacy" : "visibility"
      await live.update({
        "moderation.status": "approved",
        "moderation.hold": false,
        "moderation.reasons": [],
        listed: snap.get(field) === "public",
      })
    } else if (kind === "profile") {
      await status.set({ directoryHold: false }, { merge: true })
      await syncDirectoryEntry(db, owner)
    } else if (held?.exists) {
      const data = held.get("data") ?? {}
      if (kind === "photo") {
        await live.set({ photo: data.photo }, { merge: true })
        await status.set({ photoHold: false }, { merge: true })
      } else await live.set(data)
      await heldRef.delete()
    }
    await resolveReports(db, path, "approved")
  }

  if (action === "keep-unlisted" && path)
    await resolveReports(db, path, "kept-unlisted")

  if (
    (action === "remove" || action === "child-safety") &&
    path &&
    kind &&
    live
  ) {
    if (kind === "content" || kind === "dungeon-entry") {
      await live.update({
        listed: false,
        "moderation.status": "removed",
        "moderation.hold": true,
      })
    } else if (kind === "profile") {
      await status.set({ directoryHold: true }, { merge: true })
      await db.doc(`directory/${owner}`).delete()
    } else {
      // Posts, messages, photos: make sure they're out of view.
      const snap = await live.get()
      if (kind === "photo") {
        if (snap.get("photo") && !held?.exists)
          await heldRef.set({
            kind,
            path,
            owner,
            data: { photo: snap.get("photo") },
          })
        await live.update({ photo: FieldValue.delete() })
      } else if (snap.exists) {
        if (!held?.exists)
          await heldRef.set({ kind, path, owner, data: snap.data() ?? {} })
        await live.delete()
      }
      // Removed (not child safety): the held copy isn't needed any more.
      if (action === "remove") await heldRef.delete().catch(() => {})
    }
    await resolveReports(db, path, action)
    if (action === "remove" && owner) {
      await status.set({ strikes: FieldValue.increment(1) }, { merge: true })
      await tellUser(
        db,
        owner,
        `A moderator removed something you posted for breaking the community guidelines${why ? `: ${why}` : "."} Repeated removals mean you can't publish publicly.`
      )
    }
  }

  if (action === "child-safety" && owner) {
    // Evidence stays locked down (never deleted by the app); the account is
    // suspended; the moderator reports it to NCMEC (documentation/
    // moderation.md, "Child sexual abuse material").
    if (path) {
      const snap = live ? await live.get() : null
      await db.doc(`evidence/${pathKey(path)}`).set({
        path,
        kind,
        owner,
        preserve: true,
        held: held?.exists ? held.data() : null,
        live: snap?.exists ? snap.data() : null,
        preservedAt: FieldValue.serverTimestamp(),
        preservedBy: admin,
      })
    }
    await status.set({ suspended: true }, { merge: true })
    await db.doc(`directory/${owner}`).delete()
    await notifyModerators(
      db,
      `🚨 Child-safety action on ${path || owner}: evidence preserved and account suspended. Report it to NCMEC's CyberTipline (report.cybertip.org).`
    )
  }

  if (action === "warn" && owner)
    await tellUser(
      db,
      owner,
      `A moderator's warning: please follow the community guidelines${why ? `. ${why}` : "."}`
    )

  if ((action === "suspend" || action === "unsuspend") && owner) {
    await status.set({ suspended: action === "suspend" }, { merge: true })
    await syncDirectoryEntry(db, owner)
    if (action === "suspend")
      await tellUser(
        db,
        owner,
        "Your account is suspended: you can still sign in, but you can't publish, message or invite anyone."
      )
  }

  await db.collection("auditLog").add({
    admin,
    action,
    path: path || null,
    owner: owner || null,
    why: why.slice(0, 1000),
    at: FieldValue.serverTimestamp(),
  })
}

/** Distinct things with open reports (for the "queue over 10" alert). */
export async function openQueueSize(db: Firestore) {
  const open = await db
    .collection("reports")
    .where("status", "==", "open")
    .get()
  return new Set(open.docs.map((d) => d.get("path"))).size
}
