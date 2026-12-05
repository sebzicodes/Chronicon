// Friendships between two accounts: one doc per pair at
// `friendships/{lowerUid}_{higherUid}`. A request creates it as pending
// (and drops a friend request in the other person's inbox); the other
// person accepts (status → accepted) or declines (delete). Either can
// unfriend (delete). Mirrored in firestore.rules.

import {
  deleteDoc,
  doc,
  serverTimestamp,
  writeBatch,
  updateDoc,
  type Timestamp,
} from "firebase/firestore"

import { db } from "@/lib/firebase"
import { countToday } from "@/lib/daily-limits"
import { sendToInbox } from "@/lib/inbox"

export type Friendship = {
  id: string
  /** The other person. */
  uid: string
  name: string
  status: "pending" | "accepted"
  /** True when the signed-in user sent the request. */
  outgoing: boolean
  createdAt: Timestamp | null
}

export function friendshipId(a: string, b: string) {
  return a < b ? `${a}_${b}` : `${b}_${a}`
}

/** Reads a friendship doc from `me`'s side, or null if malformed. */
export function readFriendship(
  me: string,
  id: string,
  data: Record<string, unknown>
): Friendship | null {
  const members = data.members as string[] | undefined
  const other = members?.find((m) => m !== me)
  if (!other) return null
  const names = (data.names ?? {}) as Record<string, string>
  return {
    id,
    uid: other,
    name: names[other] || "Adventurer",
    status: data.status === "accepted" ? "accepted" : "pending",
    outgoing: data.requester === me,
    createdAt: (data.createdAt as Timestamp | undefined) ?? null,
  }
}

/** Sends a friend request: pending friendship + a note in their inbox. */
export async function requestFriend(
  me: { uid: string; name: string },
  them: { uid: string; name: string }
) {
  const members = [me.uid, them.uid].sort()
  // Counted against the daily limit in the same batch (firestore.rules).
  const batch = writeBatch(db)
  await countToday(batch, me.uid, "friend-requests")
  batch.set(doc(db, "friendships", friendshipId(me.uid, them.uid)), {
    members,
    names: { [me.uid]: me.name, [them.uid]: them.name },
    requester: me.uid,
    status: "pending",
    createdAt: serverTimestamp(),
  })
  await batch.commit()
  await sendToInbox(me, them.uid, {
    type: "friend-request",
    text: `${me.name} wants to add you as a friend.`,
  })
}

export function acceptFriend(me: string, other: string) {
  return updateDoc(doc(db, "friendships", friendshipId(me, other)), {
    status: "accepted",
  })
}

/** Declines a request, cancels one, or unfriends. */
export function removeFriend(me: string, other: string) {
  return deleteDoc(doc(db, "friendships", friendshipId(me, other)))
}
