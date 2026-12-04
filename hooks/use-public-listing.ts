"use client"

import { useEffect, useState } from "react"
import {
  collection,
  limit,
  onSnapshot,
  query,
  where,
  type QueryConstraint,
} from "firebase/firestore"

import { db } from "@/lib/firebase"
import type { PublicCategory, PublicEntry } from "@/lib/public-listings"

/** Most entries one listing loads (newest first after sorting). */
export const PUBLIC_LISTING_LIMIT = 300

type Loaded = { key: string; entries: PublicEntry[]; error: string | null }

/**
 * Live public entries of one category (anyone's, yours included), newest
 * first. Equality filters only and sorted client-side, so no composite
 * index is needed. Null until loaded.
 */
export function usePublicListing(category: PublicCategory) {
  const key = category.id
  const [state, setState] = useState<Loaded | null>(null)

  useEffect(() => {
    // The `visibility` filter is what lets firestore.rules allow the query.
    const constraints: QueryConstraint[] = [
      where("visibility", "==", "public"),
      // Only what the server checked and listed (lib/moderation).
      where("listed", "==", true),
    ]
    if (category.where) {
      const [field, value] = category.where
      constraints.push(where(field, "==", value))
    }
    constraints.push(limit(PUBLIC_LISTING_LIMIT))
    return onSnapshot(
      query(collection(db, category.collection), ...constraints),
      (snapshot) =>
        setState({
          key,
          error: null,
          entries: snapshot.docs
            .flatMap((d) => category.read(d.id, d.data()) ?? [])
            .sort(
              (a, b) =>
                (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0)
            ),
        }),
      (err) => setState({ key, entries: [], error: err.message })
    )
    // `category` is a constant looked up by `key`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return state?.key === key ? state : null
}
