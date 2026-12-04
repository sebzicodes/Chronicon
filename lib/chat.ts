// One-to-one chat between friends. A conversation lives at
// `chats/{pairId}` (pairId = the two uids sorted and joined with "_", the
// same id as their friendship), with its messages in
// `chats/{pairId}/messages`. The chat doc keeps the last message and each
// member's last-read time, for the conversation list and unread badges.
// Only accepted friends can write; enforced in firestore.rules.

import {
  doc,
  collection,
  serverTimestamp,
  updateDoc,
  writeBatch,
  type Timestamp,
} from "firebase/firestore"

import { db } from "@/lib/firebase"
import { friendshipId } from "@/lib/friends"

export const CHAT_MESSAGE_MAX = 2000

export type Chat = {
  id: string
  /** The other person. */
  uid: string
  name: string
  lastText: string
  lastFrom: string
  updatedAt: Timestamp | null
  /** True when the other person wrote after the user last read it. */
  unread: boolean
}

export type ChatMessage = {
  id: string
  from: string
  text: string
  createdAt: Timestamp | null
}

export function chatId(a: string, b: string) {
  return friendshipId(a, b)
}

export function readChat(
  me: string,
  id: string,
  data: Record<string, unknown>
): Chat | null {
  const members = data.members as string[] | undefined
  const other = members?.find((m) => m !== me)
  if (!other) return null
  const names = (data.names ?? {}) as Record<string, string>
  const readAt = ((data.lastReadAt ?? {}) as Record<string, Timestamp>)[me]
  const updatedAt = (data.updatedAt as Timestamp | undefined) ?? null
  const lastFrom = String(data.lastFrom ?? "")
  return {
    id,
    uid: other,
    name: names[other] || "Adventurer",
    lastText: String(data.lastText ?? ""),
    lastFrom,
    updatedAt,
    unread:
      lastFrom !== me &&
      Boolean(updatedAt) &&
      (!readAt || readAt.toMillis() < updatedAt!.toMillis()),
  }
}

/**
 * Sends a message: writes it and updates the conversation (creating it on
 * the first message) in one batch.
 */
export async function sendChatMessage(
  me: { uid: string; name: string },
  them: { uid: string; name: string },
  text: string
) {
  const trimmed = text.trim().slice(0, CHAT_MESSAGE_MAX)
  if (!trimmed) return
  const id = chatId(me.uid, them.uid)
  const chatRef = doc(db, "chats", id)
  const batch = writeBatch(db)
  batch.set(
    chatRef,
    {
      members: [me.uid, them.uid].sort(),
      names: { [me.uid]: me.name, [them.uid]: them.name },
      lastText: trimmed.slice(0, 200),
      lastFrom: me.uid,
      updatedAt: serverTimestamp(),
      lastReadAt: { [me.uid]: serverTimestamp() },
    },
    { merge: true }
  )
  batch.set(doc(collection(chatRef, "messages")), {
    from: me.uid,
    text: trimmed,
    createdAt: serverTimestamp(),
  })
  await batch.commit()
}

/** Marks the conversation read up to now (for the unread badge). */
export function markChatRead(me: string, id: string) {
  return updateDoc(doc(db, "chats", id), {
    [`lastReadAt.${me}`]: serverTimestamp(),
  })
}
