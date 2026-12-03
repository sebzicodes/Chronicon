// The DM's private notes for a dungeon: `dungeons/{id}/dm/notes`, readable
// and writable only by the master (firestore.rules). Holds what players
// mustn't see: the full world story (secrets, factions, plans) and how
// magic/technology really works. What players do see lives on the dungeon
// doc itself: `playerIntro` (the story so far) and `equipment`.
//
// Dungeons made before this kept `worldStory` / `powerSystem` on the main
// doc; the lobby moves them here the first time the master opens it.

import { doc, serverTimestamp, setDoc } from "firebase/firestore"

import { db } from "@/lib/firebase"

export type DungeonNotes = { worldStory: string; powerSystem: string }

export function notesRef(dungeonId: string) {
  return doc(db, "dungeons", dungeonId, "dm", "notes")
}

export function writeNotes(dungeonId: string, notes: DungeonNotes) {
  return setDoc(notesRef(dungeonId), {
    worldStory: notes.worldStory,
    powerSystem: notes.powerSystem,
    updatedAt: serverTimestamp(),
  })
}
