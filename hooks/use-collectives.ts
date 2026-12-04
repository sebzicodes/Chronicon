"use client"

import { useEffect, useState } from "react"
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  where,
} from "firebase/firestore"

import {
  readCollective,
  readCollectiveDungeon,
  readPost,
  type Collective,
  type CollectiveDungeon,
  type CollectivePost,
} from "@/lib/collectives"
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

/** Public collectives the user isn't in yet (Discover), by name. */
export function usePublicCollectives(uid: string) {
  const [state, setState] = useState<{
    uid: string
    collectives: Collective[]
    error: string | null
  } | null>(null)

  useEffect(() => {
    // The `where` is what lets firestore.rules allow listing.
    return onSnapshot(
      query(
        collection(db, "collectives"),
        where("privacy", "==", "public"),
        where("listed", "==", true)
      ),
      (snapshot) =>
        setState({
          uid,
          error: null,
          collectives: snapshot.docs
            .map((d) => readCollective(d.id, d.data()))
            .filter((c) => !c.members.includes(uid))
            .sort((a, b) => b.members.length - a.members.length),
        }),
      (err) => setState({ uid, collectives: [], error: err.message })
    )
  }, [uid])

  return state?.uid === uid ? state : null
}

/** A collective's feed, newest first (latest 50), live. */
export function useCollectivePosts(id: string) {
  const [state, setState] = useState<{
    id: string
    posts: CollectivePost[]
    error: string | null
  } | null>(null)

  useEffect(() => {
    return onSnapshot(
      query(
        collection(db, "collectives", id, "posts"),
        orderBy("createdAt", "desc"),
        limit(50)
      ),
      (snapshot) =>
        setState({
          id,
          error: null,
          posts: snapshot.docs.map((d) =>
            readPost(d.id, d.data({ serverTimestamps: "estimate" }))
          ),
        }),
      (err) => setState({ id, posts: [], error: err.message })
    )
  }, [id])

  return state?.id === id ? state : null
}

/** Dungeons linked to a collective, by name, live. */
export function useCollectiveDungeons(id: string) {
  const [state, setState] = useState<{
    id: string
    dungeons: CollectiveDungeon[]
    error: string | null
  } | null>(null)

  useEffect(() => {
    return onSnapshot(
      collection(db, "collectives", id, "dungeons"),
      (snapshot) =>
        setState({
          id,
          error: null,
          dungeons: snapshot.docs
            .map((d) => readCollectiveDungeon(d.id, d.data()))
            .sort((a, b) => a.name.localeCompare(b.name)),
        }),
      (err) => setState({ id, dungeons: [], error: err.message })
    )
  }, [id])

  return state?.id === id ? state : null
}

/**
 * Collectives to show on someone's profile: their public ones, plus the
 * private ones you're both in ("mutual"). Needs the members + privacy
 * index in firestore.indexes.json.
 */
export function useProfileCollectives(uid: string, me: string) {
  const [state, setState] = useState<{
    key: string
    publicOnes: Collective[] | null
    mine: Collective[] | null
  }>({ key: "", publicOnes: null, mine: null })
  const key = `${uid}/${me}`

  useEffect(() => {
    const k = `${uid}/${me}`
    const set = (
      patch: Partial<{ publicOnes: Collective[]; mine: Collective[] }>
    ) =>
      setState((prev) =>
        prev.key === k
          ? { ...prev, ...patch }
          : { key: k, publicOnes: null, mine: null, ...patch }
      )
    const unsubPublic = onSnapshot(
      query(
        collection(db, "collectives"),
        where("members", "array-contains", uid),
        where("privacy", "==", "public"),
        where("listed", "==", true)
      ),
      (snapshot) =>
        set({
          publicOnes: snapshot.docs.map((d) => readCollective(d.id, d.data())),
        }),
      () => set({ publicOnes: [] })
    )
    const unsubMine = onSnapshot(
      query(
        collection(db, "collectives"),
        where("members", "array-contains", me)
      ),
      (snapshot) =>
        set({
          mine: snapshot.docs.map((d) => readCollective(d.id, d.data())),
        }),
      () => set({ mine: [] })
    )
    return () => {
      unsubPublic()
      unsubMine()
    }
  }, [uid, me])

  if (state.key !== key || state.publicOnes === null || state.mine === null)
    return null
  const byId = new Map<string, { collective: Collective; mutual: boolean }>()
  for (const c of state.mine.filter((c) => c.members.includes(uid)))
    byId.set(c.id, { collective: c, mutual: true })
  for (const c of state.publicOnes)
    if (!byId.has(c.id)) byId.set(c.id, { collective: c, mutual: false })
  return [...byId.values()].sort((a, b) =>
    a.collective.name.localeCompare(b.collective.name)
  )
}
