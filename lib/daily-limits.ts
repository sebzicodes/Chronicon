"use client"

// Daily limits on things written straight from the browser (documentation/
// moderation.md, "Limits"): each counted write also bumps
// dailyCounts/{uid}_{name} in the same batch, and firestore.rules check the
// counter went up by exactly one and stays under the limit for the 24 hours
// since its window started.

import {
  doc,
  getDoc,
  serverTimestamp,
  type Timestamp,
  type WriteBatch,
} from "firebase/firestore"

import { db } from "@/lib/firebase"

/** Mirrors limitFor() in firestore.rules. */
export const DAILY_LIMITS = {
  "friend-requests": {
    limit: 50,
    message: "You've sent a lot of friend requests today. Try again tomorrow.",
  },
  "stranger-messages": {
    limit: 20,
    message:
      "You've messaged a lot of people you aren't friends with today. Try again tomorrow.",
  },
} as const

export type DailyLimit = keyof typeof DAILY_LIMITS

const DAY = 24 * 60 * 60 * 1000

/**
 * Adds the counter bump to `batch`. Throws the friendly message when the
 * limit's already reached (the rules would refuse anyway).
 */
export async function countToday(
  batch: WriteBatch,
  uid: string,
  name: DailyLimit
) {
  const ref = doc(db, "dailyCounts", `${uid}_${name}`)
  const snap = await getDoc(ref)
  const start = snap.get("windowStart") as Timestamp | undefined
  const count = Number(snap.get("count") ?? 0)
  if (!snap.exists() || !start || Date.now() - start.toMillis() > DAY) {
    batch.set(ref, { windowStart: serverTimestamp(), count: 1 })
    return
  }
  if (count >= DAILY_LIMITS[name].limit)
    throw new Error(DAILY_LIMITS[name].message)
  batch.set(ref, { windowStart: start, count: count + 1 })
}
