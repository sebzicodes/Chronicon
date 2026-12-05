// Firestore writes that connect library entities to dungeons. Both are
// re-checked by firestore.rules: the entity's system must match the
// dungeon's.

import type { User } from "firebase/auth"
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore"

import { ENTITY_KINDS, type EntityKind, type Sheet } from "@/lib/entities"
import { ensureNamesChecked } from "@/lib/api"
import { db } from "@/lib/firebase"
import type { SystemId } from "@/lib/systems"
import type { Visibility } from "@/lib/visibility"
import type { WorldId } from "@/lib/worlds"

type EntityRef = {
  id: string
  name: string
  system: SystemId
  world: WorldId | undefined
  sheet: Sheet
  details: Record<string, string>
  visibility?: Visibility
}

/** World + details, leaving out `world` for pre-world entities. */
function worldFields(entity: EntityRef) {
  return {
    ...(entity.world ? { world: entity.world } : {}),
    details: entity.details,
  }
}

/**
 * Copies a library NPC or creature into a dungeon (master only). It's a
 * snapshot: later edits to the library copy don't change the dungeon's.
 */
export async function addEntityToDungeon(
  kind: Exclude<EntityKind, "character">,
  entity: EntityRef,
  dungeonId: string,
  /**
   * Pre-generated id for the copy, so retrying after a timeout can't add it
   * twice (copies can't be updated, so an existing one is left alone).
   */
  copyId?: string
) {
  const data = {
    name: entity.name,
    system: entity.system,
    sheet: entity.sheet,
    ...worldFields(entity),
    // The copy starts with the library version's setting; the DM can change
    // it per dungeon.
    visibility: entity.visibility ?? "private",
    sourceId: entity.id,
    createdAt: serverTimestamp(),
  }
  const copies = collection(
    db,
    "dungeons",
    dungeonId,
    ENTITY_KINDS[kind].collection
  )
  if (!copyId) return addDoc(copies, data)
  const ref = doc(copies, copyId)
  if ((await getDoc(ref)).exists()) return ref
  await setDoc(ref, data)
  return ref
}

/**
 * Sets the signed-in user's character in a dungeon they've joined or run
 * (`dungeons/{id}/party/{uid}`). A snapshot, so the master can read it.
 */
export async function setPartyCharacter(
  user: User,
  character: EntityRef,
  dungeonId: string
) {
  // Party names are seen by the whole table: the server checks the
  // character's name first (firestore.rules require its stamp).
  await ensureNamesChecked("characters", character.id)
  return setDoc(doc(db, "dungeons", dungeonId, "party", user.uid), {
    characterId: character.id,
    name: character.name,
    system: character.system,
    sheet: character.sheet,
    ...worldFields(character),
    playerName: user.displayName || user.email?.split("@")[0] || "Player",
    updatedAt: serverTimestamp(),
  })
}

/**
 * After a character is edited, refresh its copy in every dungeon the user
 * is playing it in, joined or their own (party docs are snapshots).
 */
export async function syncPartyCharacter(user: User, character: EntityRef) {
  const dungeons = collection(db, "dungeons")
  const [joined, mastered] = await Promise.all([
    getDocs(query(dungeons, where("players", "array-contains", user.uid))),
    getDocs(query(dungeons, where("master", "==", user.uid))),
  ])
  await Promise.all(
    [...joined.docs, ...mastered.docs].map(async (dungeon) => {
      const party = await getDoc(doc(dungeon.ref, "party", user.uid))
      if (party.data()?.characterId === character.id) {
        await setPartyCharacter(user, character, dungeon.id)
      }
    })
  )
}
