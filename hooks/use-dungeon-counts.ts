"use client"

import { useEffect, useState } from "react"
import { collection, onSnapshot } from "firebase/firestore"

import { db } from "@/lib/firebase"

export type DungeonCounts = {
  items: number
  maps: number
  npcs: number
  creatures: number
  lore: number
  backstory: number
  party: number
}

/**
 * Live counts of everything in a dungeon, for the lobby's overview (master
 * only: the subcollections are readable in full only by the master). Null
 * until each one has loaded.
 */
export function useDungeonCounts(dungeonId: string, enabled: boolean) {
  const [counts, setCounts] = useState<Partial<DungeonCounts>>({})

  useEffect(() => {
    if (!enabled) return
    const set = (patch: Partial<DungeonCounts>) =>
      setCounts((prev) => ({ ...prev, ...patch }))
    const sub = (name: string) => collection(db, "dungeons", dungeonId, name)
    const unsubscribers = [
      ...(["items", "maps", "npcs", "creatures", "party"] as const).map(
        (name) =>
          onSnapshot(
            sub(name),
            (snapshot) => set({ [name]: snapshot.size }),
            () => {}
          )
      ),
      onSnapshot(
        sub("lore"),
        (snapshot) => {
          const backstory = snapshot.docs.filter(
            (d) => d.data().kind === "backstory"
          ).length
          set({ lore: snapshot.size - backstory, backstory })
        },
        () => {}
      ),
    ]
    return () => unsubscribers.forEach((unsubscribe) => unsubscribe())
  }, [dungeonId, enabled])

  return counts
}
