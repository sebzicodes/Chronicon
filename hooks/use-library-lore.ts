"use client"

import { useEffect, useState } from "react"
import { collection, onSnapshot, query, where } from "firebase/firestore"

import { db } from "@/lib/firebase"
import {
  readLibraryLore,
  type LibraryLoreEntry,
  type LibraryLoreKind,
} from "@/lib/library-lore"

type Loaded = {
  key: string
  entries: LibraryLoreEntry[]
  error: string | null
}

/**
 * Live list of the user's library entries of one kind, oldest first
 * (sorted client-side to avoid a composite index). Null until loaded.
 */
export function useLibraryLore(uid: string, kind: LibraryLoreKind) {
  const key = `${uid}/${kind}`
  const [state, setState] = useState<Loaded | null>(null)

  useEffect(() => {
    return onSnapshot(
      query(
        collection(db, "lore"),
        where("owner", "==", uid),
        where("kind", "==", kind)
      ),
      (snapshot) =>
        setState({
          key,
          error: null,
          entries: snapshot.docs
            .map((d) => readLibraryLore(d.id, d.data()))
            .sort(
              (a, b) =>
                (a.createdAt?.toMillis() ?? Infinity) -
                (b.createdAt?.toMillis() ?? Infinity)
            ),
        }),
      (err) => setState({ key, entries: [], error: err.message })
    )
  }, [uid, kind, key])

  return state?.key === key ? state : null
}
