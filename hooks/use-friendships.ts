"use client"

import { useEffect, useState } from "react"
import { collection, onSnapshot, query, where } from "firebase/firestore"

import { db } from "@/lib/firebase"
import { readFriendship, type Friendship } from "@/lib/friends"

/**
 * Live friendships (accepted and pending, both directions), sorted by name.
 * Null until loaded.
 */
export function useFriendships(uid: string) {
  const [state, setState] = useState<{
    uid: string
    friendships: Friendship[]
    error: string | null
  } | null>(null)

  useEffect(() => {
    return onSnapshot(
      query(
        collection(db, "friendships"),
        where("members", "array-contains", uid)
      ),
      (snapshot) =>
        setState({
          uid,
          error: null,
          friendships: snapshot.docs
            .map((d) => readFriendship(uid, d.id, d.data()))
            .filter((f): f is Friendship => f !== null)
            .sort((a, b) => a.name.localeCompare(b.name)),
        }),
      (err) => setState({ uid, friendships: [], error: err.message })
    )
  }, [uid])

  return state?.uid === uid ? state : null
}
