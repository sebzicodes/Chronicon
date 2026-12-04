"use client"

import { useEffect } from "react"
import {
  collection,
  onSnapshot,
  query,
  where,
  type DocumentData,
  type QueryDocumentSnapshot,
} from "firebase/firestore"

import { db } from "@/lib/firebase"
import { contentHash, requestPublish } from "@/lib/moderation/client"
import type { ContentKind } from "@/lib/moderation/extract"
import {
  DUNGEON_ENTRY_COLLECTIONS,
  PUBLISHABLE,
  readModeration,
  type PublishableKind,
} from "@/lib/moderation/publishing"

// Checks already asked for this session ("kind/id/hash"), so a refused or
// failing document isn't sent again and again.
const asked = new Set<string>()

/**
 * Sends a Public document for checking when it isn't listed and its text
 * changed since the last check (a refused one keeps its old hash, so it's
 * not re-sent until it's edited).
 */
async function maybePublish(
  kind: PublishableKind,
  hashKind: ContentKind,
  id: string,
  snap: QueryDocumentSnapshot<DocumentData>
) {
  const data = snap.data()
  if (data.listed === true || snap.metadata.hasPendingWrites) return
  const hash = await contentHash(hashKind, data)
  if (readModeration(data.moderation)?.contentHash === hash) return
  const key = `${kind}/${id}/${hash}`
  if (asked.has(key)) return
  asked.add(key)
  await requestPublish(kind, id).catch(() => {
    // Shown on the item's own page (its status stays "Checking…"); retried
    // after a reload.
  })
}

/**
 * Mounted in the signed-in header: watches the user's own Public content and
 * gets it checked and listed (or refused) by the server. This is what runs
 * the publish route after picking Public or saving an edit, on every page,
 * without each form having to.
 */
export function PublishWatcher({ uid }: { uid: string }) {
  useEffect(() => {
    const stops = Object.entries(PUBLISHABLE).map(([kind, info]) =>
      onSnapshot(
        query(
          collection(db, info.collection),
          where(info.ownerField, "==", uid),
          where(info.visibilityField, "==", "public")
        ),
        (snapshot) => {
          for (const d of snapshot.docs)
            void maybePublish(
              kind as PublishableKind,
              kind as ContentKind,
              d.id,
              d
            )
        },
        () => {}
      )
    )
    return () => stops.forEach((stop) => stop())
  }, [uid])
  return null
}

/**
 * The same for a dungeon's own Public entries (items, maps, lore, NPCs,
 * creatures), while its DM has the lobby open.
 */
export function useDungeonEntryPublisher(dungeonId: string, isMaster: boolean) {
  useEffect(() => {
    if (!isMaster) return
    const stops = DUNGEON_ENTRY_COLLECTIONS.map((sub) =>
      onSnapshot(
        query(
          collection(db, "dungeons", dungeonId, sub),
          where("visibility", "==", "public")
        ),
        (snapshot) => {
          for (const d of snapshot.docs)
            void maybePublish(
              "dungeon-entry",
              "dungeon-entry",
              `${dungeonId}/${sub}/${d.id}`,
              d
            )
        },
        () => {}
      )
    )
    return () => stops.forEach((stop) => stop())
  }, [dungeonId, isMaster])
}
