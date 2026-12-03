"use client"

import { useEffect, useState } from "react"
import { collection, onSnapshot } from "firebase/firestore"

import { db } from "@/lib/firebase"
import { readInboxMessage, type InboxMessage } from "@/lib/inbox"

/** Live inbox, newest first. Null until loaded. */
export function useInbox(uid: string) {
  const [state, setState] = useState<{
    uid: string
    messages: InboxMessage[]
    error: string | null
  } | null>(null)

  useEffect(() => {
    return onSnapshot(
      collection(db, "users", uid, "inbox"),
      (snapshot) =>
        setState({
          uid,
          error: null,
          messages: snapshot.docs
            .map((d) => readInboxMessage(d.id, d.data()))
            .sort(
              (a, b) =>
                (b.createdAt?.toMillis() ?? Infinity) -
                (a.createdAt?.toMillis() ?? Infinity)
            ),
        }),
      (err) => setState({ uid, messages: [], error: err.message })
    )
  }, [uid])

  return state?.uid === uid ? state : null
}
