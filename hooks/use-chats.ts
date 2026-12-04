"use client"

import { useEffect, useState } from "react"
import {
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  where,
  type Timestamp,
} from "firebase/firestore"

import { readChat, type Chat, type ChatMessage } from "@/lib/chat"
import { db } from "@/lib/firebase"

/**
 * The user's conversations, live, most recent first (sorted client-side,
 * so no composite index is needed). Null until loaded.
 */
export function useChats(uid: string) {
  const [state, setState] = useState<{
    uid: string
    chats: Chat[]
    error: string | null
  } | null>(null)

  useEffect(() => {
    return onSnapshot(
      query(collection(db, "chats"), where("members", "array-contains", uid)),
      (snapshot) =>
        setState({
          uid,
          error: null,
          chats: snapshot.docs
            .flatMap((d) => readChat(uid, d.id, d.data()) ?? [])
            .sort(
              (a, b) =>
                (b.updatedAt?.toMillis() ?? Infinity) -
                (a.updatedAt?.toMillis() ?? Infinity)
            ),
        }),
      (err) => setState({ uid, chats: [], error: err.message })
    )
  }, [uid])

  return state?.uid === uid ? state : null
}

const MESSAGE_LIMIT = 200

/** The last messages of one conversation, oldest first, live. */
export function useChatMessages(chatId: string) {
  const [state, setState] = useState<{
    id: string
    messages: ChatMessage[]
    error: string | null
  } | null>(null)

  useEffect(() => {
    return onSnapshot(
      query(
        collection(db, "chats", chatId, "messages"),
        orderBy("createdAt", "desc"),
        limit(MESSAGE_LIMIT)
      ),
      // Pending server timestamps show the user's own message straight away.
      { includeMetadataChanges: false },
      (snapshot) =>
        setState({
          id: chatId,
          error: null,
          messages: snapshot.docs
            .map((d) => ({
              id: d.id,
              from: String(d.data().from ?? ""),
              text: String(d.data().text ?? ""),
              createdAt:
                (d.data({ serverTimestamps: "estimate" }).createdAt as
                  | Timestamp
                  | undefined) ?? null,
            }))
            .reverse(),
        }),
      // A conversation that doesn't exist yet reads as empty.
      () => setState({ id: chatId, messages: [], error: null })
    )
  }, [chatId])

  return state?.id === chatId ? state : null
}
