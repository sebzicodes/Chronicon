"use client"

import { useEffect, useState } from "react"
import { doc, onSnapshot, type Timestamp } from "firebase/firestore"

import { readAgeBand } from "@/lib/age"
import { db } from "@/lib/firebase"
import {
  readExperience,
  readLinks,
  readProfileVisibility,
  type Profile,
} from "@/lib/profile"

type ProfileState = {
  uid: string
  profile: Profile | null
  error: string | null
}

/**
 * Live `users/{uid}` profile. `loaded` is false until the first snapshot;
 * `profile` is null when the user has never saved one.
 */
export function useProfile(uid: string) {
  // Tagged with the uid it was loaded for, so a stale profile from a previous
  // user reads as "not loaded" without resetting state inside the effect.
  const [state, setState] = useState<ProfileState | null>(null)

  useEffect(() => {
    return onSnapshot(
      doc(db, "users", uid),
      (snapshot) => {
        const data = snapshot.data()
        setState({
          uid,
          error: null,
          profile: data
            ? {
                displayName: (data.displayName as string) ?? "",
                username: (data.username as string) ?? "",
                experience: readExperience(data.experience),
                city: (data.city as string) ?? "",
                links: readLinks(data.links),
                bio: (data.bio as string) ?? "",
                tags: (data.tags as string[]) ?? [],
                visibility: readProfileVisibility(data.visibility),
                ageBand: readAgeBand(data.ageBand),
                directoryOptIn: data.directoryOptIn === true,
                openMessages: data.openMessages === true,
                createdAt: (data.createdAt as Timestamp | undefined) ?? null,
              }
            : null,
        })
      },
      (err) => setState({ uid, profile: null, error: err.message })
    )
  }, [uid])

  const current = state?.uid === uid ? state : null
  return {
    loaded: current !== null,
    profile: current?.profile ?? null,
    error: current?.error ?? null,
  }
}
