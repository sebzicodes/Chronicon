// Template previews. A dungeon created from a template (lib/create-from-
// template.ts) starts with `draft: true`: it works like any dungeon (lobby,
// invite link), but isn't listed under Your dungeons. The first edit by the
// DM, or the first player to join, saves it (`draft: false`). Previews left
// untouched are deleted after DRAFT_LIFETIME_MS.

import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  updateDoc,
  where,
  type DocumentReference,
  type Timestamp,
} from "firebase/firestore"

import { db } from "@/lib/firebase"

export const DRAFT_LIFETIME_MS = 24 * 60 * 60 * 1000

// Firestore doesn't cascade deletes, so these are emptied before the
// dungeon doc (their rules check the parent's `master`, which fails once
// the parent is gone).
export const DUNGEON_SUBCOLLECTIONS = [
  "items",
  "maps",
  "npcs",
  "creatures",
  "lore",
  "party",
  "dm",
] as const

/**
 * Saves a template preview to Your dungeons. Call after any change the
 * master makes in the lobby; on an already-saved dungeon it's a no-op write.
 */
export function keepDungeon(dungeonId: string) {
  return updateDoc(doc(db, "dungeons", dungeonId), { draft: false })
}

/** Deletes a dungeon and everything in it (master only). */
export async function deleteDungeon(ref: DocumentReference) {
  await Promise.all(
    DUNGEON_SUBCOLLECTIONS.map(async (sub) => {
      const docs = await getDocs(collection(ref, sub))
      await Promise.all(docs.docs.map((d) => deleteDoc(d.ref)))
    })
  )
  await deleteDoc(ref)
}

/** The user's unsaved preview of a template, if they have one. */
export async function findDraft(uid: string, templateId: string) {
  const drafts = await getDocs(
    query(
      collection(db, "dungeons"),
      where("master", "==", uid),
      where("draft", "==", true),
      where("template", "==", templateId)
    )
  )
  return drafts.docs[0]?.id ?? null
}

/** Deletes the user's template previews older than DRAFT_LIFETIME_MS. */
export async function clearOldDrafts(uid: string) {
  const drafts = await getDocs(
    query(
      collection(db, "dungeons"),
      where("master", "==", uid),
      where("draft", "==", true)
    )
  )
  const cutoff = Date.now() - DRAFT_LIFETIME_MS
  await Promise.all(
    drafts.docs
      .filter((d) => {
        const created = d.data().createdAt as Timestamp | undefined
        return created && created.toMillis() < cutoff
      })
      .map((d) => deleteDungeon(d.ref))
  )
}
