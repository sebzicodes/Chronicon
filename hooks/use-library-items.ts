"use client"

import { useEffect, useState } from "react"
import { collection, onSnapshot, query, where } from "firebase/firestore"

import { db } from "@/lib/firebase"
import { toLibraryItem, type LibraryItem } from "@/lib/items"

type Loaded = { uid: string; items: LibraryItem[]; error: string | null }

/**
 * Live list of the user's Items library, oldest first (sorted client-side
 * to avoid a composite index). Null until loaded.
 */
export function useLibraryItems(uid: string) {
  const [state, setState] = useState<Loaded | null>(null)

  useEffect(() => {
    return onSnapshot(
      query(collection(db, "items"), where("owner", "==", uid)),
      (snapshot) =>
        setState({
          uid,
          error: null,
          items: snapshot.docs
            .map((d) => toLibraryItem(d.id, d.data()))
            .filter((item): item is LibraryItem => item !== null)
            .sort(
              (a, b) =>
                (a.createdAt?.toMillis() ?? Infinity) -
                (b.createdAt?.toMillis() ?? Infinity)
            ),
        }),
      (err) => setState({ uid, items: [], error: err.message })
    )
  }, [uid])

  return state?.uid === uid ? state : null
}
