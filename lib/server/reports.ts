// Reports (documentation/moderation.md, "Reports"): anyone can report
// public content, a profile, a profile photo, a collective post or a chat
// message. One report per person per thing (doc id), stored server-side.
// Reports from 3 different people hide it automatically; 1 is enough for
// "minor safety". Hidden things wait for a moderator (/admin/moderation).
// Relative imports: shared with scripts.

import {
  FieldValue,
  type DocumentReference,
  type Firestore,
} from "firebase-admin/firestore"

import {
  DUNGEON_ENTRY_COLLECTIONS,
  PUBLISHABLE,
} from "../moderation/publishing.ts"
import type { ReportKind, ReportReason } from "../moderation/reports.ts"

export { REPORT_REASONS, isReportReason } from "../moderation/reports.ts"
export type { ReportKind, ReportReason } from "../moderation/reports.ts"

/** Distinct reporters needed to hide something automatically. */
export const AUTO_HIDE_AT = 3

/** A doc id for a path ("items/abc" → "items~abc"). */
export function pathKey(path: string) {
  return path.replaceAll("/", "~")
}

type Target = {
  ref: DocumentReference
  /** Whose it is (reports of your own things are refused). */
  owner: string
}

/** Checks the path's shape for its kind and finds the owner. */
async function resolve(
  db: Firestore,
  kind: ReportKind,
  path: string,
  reporter: string
): Promise<Target | null> {
  const parts = path.split("/")
  if (parts.some((p) => !p)) return null
  const ref = db.doc(path)
  if (kind === "content") {
    const info = Object.values(PUBLISHABLE).find(
      (i) => i.collection === parts[0]
    )
    if (!info || parts.length !== 2) return null
    const snap = await ref.get()
    return snap.exists
      ? { ref, owner: String(snap.get(info.ownerField)) }
      : null
  }
  if (kind === "dungeon-entry") {
    if (
      parts.length !== 4 ||
      parts[0] !== "dungeons" ||
      !DUNGEON_ENTRY_COLLECTIONS.includes(parts[2] as never)
    )
      return null
    const [dungeon, entry] = await Promise.all([
      db.doc(`dungeons/${parts[1]}`).get(),
      ref.get(),
    ])
    return dungeon.exists && entry.exists
      ? { ref, owner: String(dungeon.get("master")) }
      : null
  }
  if (kind === "profile" || kind === "photo") {
    const expected = kind === "profile" ? "users" : "handles"
    if (parts.length !== 2 || parts[0] !== expected) return null
    return { ref, owner: parts[1] }
  }
  if (kind === "post") {
    if (
      parts.length !== 4 ||
      parts[0] !== "collectives" ||
      parts[2] !== "posts"
    )
      return null
    const snap = await ref.get()
    return snap.exists ? { ref, owner: String(snap.get("from")) } : null
  }
  if (kind === "message") {
    if (parts.length !== 4 || parts[0] !== "chats" || parts[2] !== "messages")
      return null
    // Only the two people in a conversation can report its messages.
    if (!parts[1].split("_").includes(reporter)) return null
    const snap = await ref.get()
    return snap.exists ? { ref, owner: String(snap.get("from")) } : null
  }
  return null
}

/**
 * Hides a reported thing until a moderator looks at it:
 * - public content: unlisted and held (relisting needs an admin)
 * - a profile: out of the directory (directoryHold)
 * - a photo: taken down (kept for the admin), no new photo meanwhile
 * - a post or chat message: moved out of view (kept for the admin)
 */
export async function hideTarget(
  db: Firestore,
  kind: ReportKind,
  target: Target,
  reasons: string[]
) {
  const key = pathKey(target.ref.path)
  if (kind === "content" || kind === "dungeon-entry") {
    const snap = await target.ref.get()
    const previous = (snap.get("moderation") ?? {}) as Record<string, unknown>
    await target.ref.update({
      listed: false,
      moderation: {
        ...previous,
        status: "flagged",
        hold: true,
        reasons,
        checkedAt: FieldValue.serverTimestamp(),
      },
    })
    return
  }
  if (kind === "profile") {
    await db
      .doc(`accountStatus/${target.owner}`)
      .set({ directoryHold: true }, { merge: true })
    await db.doc(`directory/${target.owner}`).delete()
    return
  }
  const snap = await target.ref.get()
  if (!snap.exists) return
  if (kind === "photo") {
    const photo = snap.get("photo")
    if (photo)
      await db.doc(`heldContent/${key}`).set({
        kind,
        path: target.ref.path,
        owner: target.owner,
        data: { photo },
        heldAt: FieldValue.serverTimestamp(),
      })
    await target.ref.update({ photo: FieldValue.delete() })
    await db
      .doc(`accountStatus/${target.owner}`)
      .set({ photoHold: true }, { merge: true })
    return
  }
  // Posts and messages: kept for the admin, gone from view.
  await db.doc(`heldContent/${key}`).set({
    kind,
    path: target.ref.path,
    owner: target.owner,
    data: snap.data() ?? {},
    heldAt: FieldValue.serverTimestamp(),
  })
  await target.ref.delete()
}

export type ReportResult =
  | { ok: true; hidden: boolean; minorSafety: boolean }
  | { ok: false; status: number; error: string }

/** Files (or updates) `reporter`'s report on a thing, hiding it if needed. */
export async function fileReport(
  db: Firestore,
  reporter: string,
  input: { kind: ReportKind; path: string; reason: ReportReason; note: string }
): Promise<ReportResult> {
  const target = await resolve(db, input.kind, input.path, reporter)
  if (!target)
    return { ok: false, status: 404, error: "That can't be reported." }
  if (target.owner === reporter)
    return { ok: false, status: 400, error: "That's yours." }

  const key = pathKey(input.path)
  await db.doc(`reports/${reporter}_${key}`).set({
    reporter,
    kind: input.kind,
    path: input.path,
    owner: target.owner,
    reason: input.reason,
    note: input.note.slice(0, 500),
    status: "open",
    createdAt: FieldValue.serverTimestamp(),
  })

  const open = await db
    .collection("reports")
    .where("path", "==", input.path)
    .where("status", "==", "open")
    .get()
  const reasons = [...new Set(open.docs.map((d) => String(d.get("reason"))))]
  const minorSafety = input.reason === "minor-safety"
  const hide = minorSafety || open.size >= AUTO_HIDE_AT
  if (hide) await hideTarget(db, input.kind, target, reasons)
  return { ok: true, hidden: hide, minorSafety }
}
