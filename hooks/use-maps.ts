"use client"

import { useEffect, useState } from "react"
import {
  and,
  collection,
  or,
  onSnapshot,
  query,
  where,
  type Query,
} from "firebase/firestore"

import type { DungeonTypeId } from "@/lib/dungeon-options"
import { db } from "@/lib/firebase"
import { toGameMap, type LibraryMap } from "@/lib/maps"

type Loaded = { key: string; maps: LibraryMap[]; error: string | null }

const SCALE_ORDER = ["galaxy", "system", "world", "region", "city"]

/** Biggest scale first, then oldest first: world map, regions, cities. */
function sortMaps(maps: LibraryMap[]) {
  return maps.sort(
    (a, b) =>
      SCALE_ORDER.indexOf(a.scale) - SCALE_ORDER.indexOf(b.scale) ||
      (a.createdAt?.toMillis() ?? Infinity) -
        (b.createdAt?.toMillis() ?? Infinity)
  )
}

function useMapQuery(key: string, build: () => Query | null) {
  const [state, setState] = useState<Loaded | null>(null)

  useEffect(() => {
    const q = build()
    if (!q) return
    return onSnapshot(
      q,
      (snapshot) =>
        setState({
          key,
          error: null,
          maps: sortMaps(
            snapshot.docs.flatMap((d) => toGameMap(d.id, d.data()) ?? [])
          ),
        }),
      (err) => setState({ key, maps: [], error: err.message })
    )
    // `build` is derived from `key`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return state?.key === key ? state : null
}

/** The user's Maps library, live. Null until loaded. */
export function useLibraryMaps(uid: string) {
  return useMapQuery(`library/${uid}`, () =>
    query(collection(db, "maps"), where("owner", "==", uid))
  )
}

/**
 * A dungeon's maps, live. The master sees all of them; players the ones
 * revealed to them; anyone else viewing a shared dungeon only Link/Public
 * ones. Each `where` is what firestore.rules let that viewer query.
 */
export function useDungeonMaps(
  dungeonId: string,
  view: "master" | "revealed" | "shared"
) {
  return useMapQuery(`dungeon/${dungeonId}/${view}`, () => {
    const maps = collection(db, "dungeons", dungeonId, "maps")
    if (view === "master") return maps
    return view === "revealed"
      ? query(maps, where("revealed", "==", true))
      : // Link ones, or Public ones once listed (firestore.rules isShared).
        query(
          maps,
          or(
            where("visibility", "==", "link"),
            and(
              where("visibility", "==", "public"),
              where("listed", "==", true)
            )
          )
        )
  })
}

/**
 * Other people's public library maps for a world type (`enabled` false
 * skips loading). Equality filters only, so no composite index is needed.
 */
export function usePublicMaps(
  world: DungeonTypeId,
  uid: string,
  enabled: boolean
) {
  const state = useMapQuery(`public/${world}/${enabled}`, () =>
    enabled
      ? query(
          collection(db, "maps"),
          where("visibility", "==", "public"),
          where("listed", "==", true),
          where("world", "==", world)
        )
      : null
  )
  return state
    ? { ...state, maps: state.maps.filter((m) => m.owner !== uid) }
    : null
}
