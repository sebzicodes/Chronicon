"use client"

import { useEffect, useState } from "react"
import { doc, onSnapshot } from "firebase/firestore"

import { db } from "@/lib/firebase"

// Shared, live cache of `handles/{uid}` (uid → username), so a list of 50
// people doesn't open 50 listeners per row re-render. One listener per uid
// for as long as anything on the page shows that person.
type Entry = {
  username: string | null | undefined
  listeners: Set<() => void>
  unsubscribe: (() => void) | null
}
const cache = new Map<string, Entry>()

function subscribe(uid: string, onChange: () => void) {
  let entry = cache.get(uid)
  if (!entry) {
    entry = { username: undefined, listeners: new Set(), unsubscribe: null }
    cache.set(uid, entry)
  }
  entry.listeners.add(onChange)
  if (!entry.unsubscribe) {
    const e = entry
    e.unsubscribe = onSnapshot(
      doc(db, "handles", uid),
      (snapshot) => {
        const value = snapshot.data()?.username
        e.username = typeof value === "string" && value ? value : null
        e.listeners.forEach((l) => l())
      },
      () => {
        e.username = null
        e.listeners.forEach((l) => l())
      }
    )
  }
  return () => {
    entry!.listeners.delete(onChange)
    if (entry!.listeners.size === 0) {
      entry!.unsubscribe?.()
      cache.delete(uid)
    }
  }
}

/**
 * Someone's username, live: a string, null when they haven't picked one,
 * undefined while loading.
 */
export function useHandle(uid: string | undefined) {
  const [, setTick] = useState(0)
  useEffect(() => {
    if (!uid) return
    return subscribe(uid, () => setTick((t) => t + 1))
  }, [uid])
  return uid ? cache.get(uid)?.username : null
}

/**
 * The name to show for someone: "@username", else the name stored with the
 * message/friendship/etc. (older data, or no username yet).
 */
export function usePublicName(uid: string | undefined, fallback: string) {
  const username = useHandle(uid)
  return username ? `@${username}` : fallback
}
