// Firestore writes that connect library entities to dungeons. Both are
// re-checked by firestore.rules: the entity's system must match the
// dungeon's.

import type { User } from "firebase/auth"
import {
  addDoc,
  collection,
  doc,
  serverTimestamp,
  setDoc,
} from "firebase/firestore"

import { ENTITY_KINDS, type EntityKind, type Sheet } from "@/lib/entities"
import { db } from "@/lib/firebase"
import type { SystemId } from "@/lib/systems"

type EntityRef = {
  id: string
  name: string
  system: SystemId
  sheet: Sheet
}

/**
 * Copies a library NPC or creature into a dungeon (master only). It's a
 * snapshot: later edits to the library copy don't change the dungeon's.
 */
export function addEntityToDungeon(
  kind: Exclude<EntityKind, "character">,
  entity: EntityRef,
  dungeonId: string
) {
  return addDoc(
    collection(db, "dungeons", dungeonId, ENTITY_KINDS[kind].collection),
    {
      name: entity.name,
      system: entity.system,
      sheet: entity.sheet,
      sourceId: entity.id,
      createdAt: serverTimestamp(),
    }
  )
}

/**
 * Sets the signed-in player's character in a dungeon they've joined
 * (`dungeons/{id}/party/{uid}`). A snapshot, so the master can read it.
 */
export function setPartyCharacter(
  user: User,
  character: EntityRef,
  dungeonId: string
) {
  return setDoc(doc(db, "dungeons", dungeonId, "party", user.uid), {
    characterId: character.id,
    name: character.name,
    system: character.system,
    sheet: character.sheet,
    playerName: user.displayName || user.email?.split("@")[0] || "Player",
    updatedAt: serverTimestamp(),
  })
}
