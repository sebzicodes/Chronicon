// Inboxes between accounts: `users/{uid}/inbox/{messageId}`. Anyone signed
// in can drop a message into someone's inbox (signed with their own uid);
// only the owner can read it, mark it read or delete it. Mirrored in
// firestore.rules; see documentation/firestore-schema.md.

import type { User } from "firebase/auth"
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  updateDoc,
  type Timestamp,
} from "firebase/firestore"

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

/** Sends something to `toUid`'s inbox, signed as `from`. */
export function sendToInbox(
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
  return addDoc(collection(db, "users", toUid, "inbox"), {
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
}

export function markRead(user: User, messageId: string) {
  return updateDoc(doc(db, "users", user.uid, "inbox", messageId), {
    read: true,
  })
}

export function deleteMessage(user: User, messageId: string) {
  return deleteDoc(doc(db, "users", user.uid, "inbox", messageId))
}
