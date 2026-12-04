"use client"

import { useEffect, useState } from "react"
import { collection, doc, onSnapshot, query, where } from "firebase/firestore"

import { readCollective, type Collective } from "@/lib/collectives"
import { db } from "@/lib/firebase"

/** Collectives the user belongs to, live, by name. Null until loaded. */
export function useMyCollectives(uid: string) {
  const [state, setState] = useState<{
    uid: string
    collectives: Collective[]
    error: string | null
  } | null>(null)

  useEffect(() => {
    return onSnapshot(
      query(
        collection(db, "collectives"),
        where("members", "array-contains", uid)
      ),
      (snapshot) =>
        setState({
          uid,
          error: null,
          collectives: snapshot.docs
            .map((d) => readCollective(d.id, d.data()))
            .sort((a, b) => a.name.localeCompare(b.name)),
        }),
      (err) => setState({ uid, collectives: [], error: err.message })
    )
  }, [uid])

  return state?.uid === uid ? state : null
}

/**
 * One collective, live. `collective` is null when it doesn't exist or the
 * user can't see it.
 */
export function useCollective(id: string) {
  const [state, setState] = useState<{
    id: string
    collective: Collective | null
  } | null>(null)

  useEffect(() => {
    return onSnapshot(
      doc(db, "collectives", id),
      (snapshot) =>
        setState({
          id,
          collective: snapshot.exists()
            ? readCollective(snapshot.id, snapshot.data())
            : null,
        }),
      () => setState({ id, collective: null })
    )
  }, [id])

  return state?.id === id ? state : null
}
