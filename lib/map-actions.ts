// Firestore writes for maps: copies into a dungeon or the Maps library,
// deletes and privacy. Re-checked by firestore.rules (fields, the scale
// fitting the map's own world; any world's map can go in any dungeon).

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore"

import { keepDungeon } from "@/lib/dungeon-draft"
import { db } from "@/lib/firebase"
import { mapCopyFields, type MapFields } from "@/lib/maps"
import type { Visibility } from "@/lib/visibility"

/** Copies a map into a dungeon (private; the DM reveals it to players). */
export async function addMapToDungeon(
  dungeonId: string,
  map: MapFields,
  sourceId: string
) {
  await addDoc(collection(db, "dungeons", dungeonId, "maps"), {
    ...mapCopyFields(map),
    visibility: "private",
    sourceId,
    createdAt: serverTimestamp(),
  })
  await keepDungeon(dungeonId)
}

export async function deleteDungeonMap(dungeonId: string, mapId: string) {
  await deleteDoc(doc(db, "dungeons", dungeonId, "maps", mapId))
  await keepDungeon(dungeonId)
}

export async function setDungeonMapVisibility(
  dungeonId: string,
  mapId: string,
  visibility: Visibility
) {
  await updateDoc(doc(db, "dungeons", dungeonId, "maps", mapId), {
    visibility,
  })
  await keepDungeon(dungeonId)
}

/** Copies a map into the user's Maps library; returns the new id. */
export async function addMapToLibrary(
  uid: string,
  map: MapFields,
  sourceId: string,
  /** A copy keeps the original's rating (lib/moderation). */
  rating: "general" | "mature" = "general"
) {
  const ref = await addDoc(collection(db, "maps"), {
    ...mapCopyFields(map),
    rating,
    owner: uid,
    visibility: "private",
    sourceId,
    createdAt: serverTimestamp(),
  })
  return ref.id
}

export function deleteLibraryMap(mapId: string) {
  return deleteDoc(doc(db, "maps", mapId))
}

export function setLibraryMapVisibility(mapId: string, visibility: Visibility) {
  return updateDoc(doc(db, "maps", mapId), { visibility })
}
