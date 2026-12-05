// Per-account counters for rate limits (rateLimits/{uid}_{name},
// server-only). Fixed windows: the count resets when the window has passed.
// Shared by the API routes: relative imports only.

import type { Firestore } from "firebase-admin/firestore"

export const HOUR = 60 * 60 * 1000
export const DAY = 24 * HOUR

/** Counts one use; false when `limit` uses already happened this window. */
export async function takeSlot(
  db: Firestore,
  uid: string,
  name: string,
  limit: number,
  windowMs: number
) {
  const ref = db.doc(`rateLimits/${uid}_${name}`)
  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref)
    const now = Date.now()
    const windowStart = Number(snap.get("windowStart") ?? 0)
    const count = Number(snap.get("count") ?? 0)
    if (now - windowStart > windowMs) {
      tx.set(ref, { windowStart: now, count: 1 })
      return true
    }
    if (count >= limit) return false
    tx.update(ref, { count: count + 1 })
    return true
  })
}
