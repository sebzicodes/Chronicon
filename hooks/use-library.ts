"use client"

import { useEffect, useState } from "react"
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  where,
  type Timestamp,
} from "firebase/firestore"

import {
  kindFromCollection,
  toLibraryEntity,
  type EntityCollection,
  type EntityKindInfo,
  type LibraryEntity,
} from "@/lib/entities"
import { db } from "@/lib/firebase"
import { isSystemId, type SystemId } from "@/lib/systems"
import { isWorldId, type WorldId } from "@/lib/worlds"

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
    let latest: Loaded<LibraryEntity> | null = null
    let shown = false
    const show = () => {
      if (latest) {
        shown = true
        setState(latest)
      }
    }
    // Right after creating something, the first snapshot comes from the
    // local cache and holds only the new doc, so the rest of the list would
    // flash in a moment later. Wait for the server's copy, but fall back to
    // the cache after 2s (e.g. offline).
    const fallback = setTimeout(show, 2000)
    const unsubscribe = onSnapshot(
      query(collection(db, collectionName), where("owner", "==", uid)),
      { includeMetadataChanges: true },
      (snapshot) => {
        latest = {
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
        }
        if (shown || !snapshot.metadata.fromCache) show()
      },
      (err) => setState({ key: k, items: [], error: err.message })
    )
    return () => {
      clearTimeout(fallback)
      unsubscribe()
    }
  }, [uid, collectionName])

  return state?.key === key ? state : null
}

export type DungeonRef = {
  id: string
  name: string
  /** Undefined for dungeons made before rule systems existed. */
  system: SystemId | undefined
  /** World type (the dungeon's `type`). */
  world: WorldId | undefined
  /** How many players have joined (the DM isn't counted). */
  players: number
  /** Story arcs so far. Arcs aren't built yet, so this reads 0 for now. */
  arcs: number
  createdAt: Timestamp | null
}

/**
 * Live list of dungeons the user runs (`master`; template previews that
 * haven't been saved yet are left out, see lib/dungeon-draft.ts), has joined (`player`), or
 * anyone has made `public` (up to 50), newest first, with each one's rule
 * system.
 */
export function useDungeonRefs(
  uid: string,
  mode: "master" | "player" | "public"
) {
  const key = `${uid}/${mode}`
  const [state, setState] = useState<Loaded<DungeonRef> | null>(null)

  useEffect(() => {
    const k = `${uid}/${mode}`
    const q =
      mode === "master"
        ? query(collection(db, "dungeons"), where("master", "==", uid))
        : mode === "player"
          ? query(
              collection(db, "dungeons"),
              where("players", "array-contains", uid)
            )
          : // The `where` is what lets firestore.rules allow this query.
            query(
              collection(db, "dungeons"),
              where("visibility", "==", "public"),
              where("listed", "==", true),
              limit(50)
            )
    return onSnapshot(
      q,
      (snapshot) =>
        setState({
          key: k,
          error: null,
          items: snapshot.docs
            .filter((d) => d.data().draft !== true)
            .map((d) => ({
              id: d.id,
              name: String(d.data().name ?? ""),
              system: isSystemId(d.data().system) ? d.data().system : undefined,
              world: isWorldId(d.data().type) ? d.data().type : undefined,
              players: countOf(d.data().players),
              arcs: countOf(d.data().arcs),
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

function countOf(value: unknown) {
  return Array.isArray(value) ? value.length : 0
}

/**
 * Parses a `{collection}/{id}` reference (the `?use=` / `?with=` query
 * params that carry a library entity into the dungeon pages).
 */
export function parseEntityParam(value: string | null) {
  const [collectionName, id, ...rest] = (value ?? "").split("/")
  const info = kindFromCollection(collectionName)
  return info && id && rest.length === 0 ? { info, id } : null
}

export type OwnedEntity = { info: EntityKindInfo; entity: LibraryEntity }

/**
 * Live copy of one of the user's own library entities. Undefined while
 * loading; null if the param is malformed, the entity is missing, or it
 * isn't theirs.
 */
export function useOwnedEntity(uid: string, param: string | null) {
  const parsed = parseEntityParam(param)
  const key = parsed ? `${parsed.info.collection}/${parsed.id}` : null
  const [state, setState] = useState<{
    key: string
    value: OwnedEntity | null
  } | null>(null)

  useEffect(() => {
    const ref = parseEntityParam(key)
    if (!ref || !key) return
    return onSnapshot(
      doc(db, ref.info.collection, ref.id),
      (snapshot) => {
        const data = snapshot.data()
        const entity = data ? toLibraryEntity(snapshot.id, data) : null
        setState({
          key,
          value:
            entity && entity.owner === uid ? { info: ref.info, entity } : null,
        })
      },
      () => setState({ key, value: null })
    )
  }, [uid, key])

  if (!key) return null
  return state?.key === key ? state.value : undefined
}
