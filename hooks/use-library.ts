"use client"

import { useEffect, useState } from "react"
import {
  collection,
  onSnapshot,
  query,
  where,
  type Timestamp,
} from "firebase/firestore"

import {
  toLibraryEntity,
  type EntityCollection,
  type LibraryEntity,
} from "@/lib/entities"
import { db } from "@/lib/firebase"
import { isSystemId, type SystemId } from "@/lib/systems"

type Loaded<T> = { key: string; items: T[]; error: string | null }

/**
 * Live list of the user's own characters, NPCs or creatures, oldest first.
 * Returns null until loaded. Sorted client-side to avoid a composite index.
 */
export function useLibrary(uid: string, collectionName: EntityCollection) {
  const key = `${uid}/${collectionName}`
  // Tagged with what it was loaded for, so a stale list reads as "not
  // loaded" without resetting state inside the effect.
  const [state, setState] = useState<Loaded<LibraryEntity> | null>(null)

  useEffect(() => {
    const k = `${uid}/${collectionName}`
    return onSnapshot(
      query(collection(db, collectionName), where("owner", "==", uid)),
      (snapshot) =>
        setState({
          key: k,
          error: null,
          items: snapshot.docs
            .map((d) => toLibraryEntity(d.id, d.data()))
            .filter((e): e is LibraryEntity => e !== null)
            .sort(
              (a, b) =>
                (a.createdAt?.toMillis() ?? Infinity) -
                (b.createdAt?.toMillis() ?? Infinity)
            ),
        }),
      (err) => setState({ key: k, items: [], error: err.message })
    )
  }, [uid, collectionName])

  return state?.key === key ? state : null
}

export type DungeonRef = {
  id: string
  name: string
  /** Undefined for dungeons made before rule systems existed. */
  system: SystemId | undefined
  createdAt: Timestamp | null
}

/**
 * Live list of dungeons the user runs (`master`) or has joined (`player`),
 * newest first, with each one's rule system.
 */
export function useDungeonRefs(uid: string, mode: "master" | "player") {
  const key = `${uid}/${mode}`
  const [state, setState] = useState<Loaded<DungeonRef> | null>(null)

  useEffect(() => {
    const k = `${uid}/${mode}`
    const q =
      mode === "master"
        ? query(collection(db, "dungeons"), where("master", "==", uid))
        : query(
            collection(db, "dungeons"),
            where("players", "array-contains", uid)
          )
    return onSnapshot(
      q,
      (snapshot) =>
        setState({
          key: k,
          error: null,
          items: snapshot.docs
            .map((d) => ({
              id: d.id,
              name: String(d.data().name ?? ""),
              system: isSystemId(d.data().system) ? d.data().system : undefined,
              createdAt: (d.data().createdAt as Timestamp | undefined) ?? null,
            }))
            .sort(
              (a, b) =>
                (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0)
            ),
        }),
      (err) => setState({ key: k, items: [], error: err.message })
    )
  }, [uid, mode])

  return state?.key === key ? state : null
}
