// Inboxes between accounts: `users/{uid}/inbox/{messageId}`. Anyone signed
// in can drop a message into someone's inbox (signed with their own uid);
// only the owner can read it, mark it read or delete it. Mirrored in
// firestore.rules; see documentation/firestore-schema.md.

import type { User } from "firebase/auth"
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  updateDoc,
  writeBatch,
  type Timestamp,
} from "firebase/firestore"

import { countToday } from "@/lib/daily-limits"
import { db } from "@/lib/firebase"

export type InboxType =
  "message" | "friend-request" | "dungeon-invite" | "collective-invite"

export const MESSAGE_MAX = 1000

export type InboxMessage = {
  id: string
  type: InboxType
  fromUid: string
  fromName: string
  text: string
  /** Dungeon invites: which dungeon. */
  dungeonId?: string
  dungeonName?: string
  /** Collective invites: which collective. */
  collectiveId?: string
  collectiveName?: string
  read: boolean
  createdAt: Timestamp | null
}

export function readInboxMessage(
  id: string,
  data: Record<string, unknown>
): InboxMessage {
  const type = data.type
  return {
    id,
    type:
      type === "friend-request" ||
      type === "dungeon-invite" ||
      type === "collective-invite"
        ? type
        : "message",
    fromUid: String(data.fromUid ?? ""),
    fromName: String(data.fromName ?? "Someone"),
    text: String(data.text ?? ""),
    dungeonId: typeof data.dungeonId === "string" ? data.dungeonId : undefined,
    dungeonName:
      typeof data.dungeonName === "string" ? data.dungeonName : undefined,
    collectiveId:
      typeof data.collectiveId === "string" ? data.collectiveId : undefined,
    collectiveName:
      typeof data.collectiveName === "string" ? data.collectiveName : undefined,
    read: data.read === true,
    createdAt: (data.createdAt as Timestamp | undefined) ?? null,
  }
}

/**
 * Sends something to `toUid`'s inbox, signed as `from`. A message to
 * someone who isn't a friend counts against the daily limit
 * (lib/daily-limits.ts), in the same batch.
 */
export async function sendToInbox(
  from: { uid: string; name: string },
  toUid: string,
  message: {
    type: InboxType
    text: string
    dungeonId?: string
    dungeonName?: string
    collectiveId?: string
    collectiveName?: string
  }
) {
  const batch = writeBatch(db)
  if (message.type === "message") {
    const pair = [from.uid, toUid].sort().join("_")
    const friendship = await getDoc(doc(db, "friendships", pair)).catch(
      () => null
    )
    if (friendship?.get("status") !== "accepted")
      await countToday(batch, from.uid, "stranger-messages")
  }
  batch.set(doc(collection(db, "users", toUid, "inbox")), {
    type: message.type,
    fromUid: from.uid,
    fromName: from.name.slice(0, 50),
    text: message.text.trim().slice(0, MESSAGE_MAX),
    ...(message.dungeonId
      ? {
          dungeonId: message.dungeonId,
          dungeonName: (message.dungeonName ?? "").slice(0, 100),
        }
      : {}),
    ...(message.collectiveId
      ? {
          collectiveId: message.collectiveId,
          collectiveName: (message.collectiveName ?? "").slice(0, 60),
        }
      : {}),
    read: false,
    createdAt: serverTimestamp(),
  })
  await batch.commit()
}

export function markRead(user: User, messageId: string) {
  return updateDoc(doc(db, "users", user.uid, "inbox", messageId), {
    read: true,
  })
}

export function deleteMessage(user: User, messageId: string) {
  return deleteDoc(doc(db, "users", user.uid, "inbox", messageId))
}
