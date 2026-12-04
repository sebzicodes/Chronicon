// Revealing dungeon content to its players. Separate from privacy
// (`visibility`, which controls sharing outside the table): only the DM can
// reveal, and players see revealed entries in their lobby. Stored as
// `revealed` (bool) + `revealedAt` on items, lore/backstories, NPCs,
// creatures and maps; enforced in firestore.rules (players can read
// revealed entries of dungeons they've joined).

import {
  deleteField,
  doc,
  serverTimestamp,
  updateDoc,
  type Timestamp,
} from "firebase/firestore"

import { keepDungeon } from "@/lib/dungeon-draft"
import { db } from "@/lib/firebase"

export type RevealableSub = "items" | "lore" | "npcs" | "creatures" | "maps"

export type RevealState = {
  revealed: boolean
  revealedAt: Timestamp | null
}

export function readReveal(data: Record<string, unknown>): RevealState {
  return {
    revealed: data.revealed === true,
    revealedAt: (data.revealedAt as Timestamp | undefined) ?? null,
  }
}

/** DM only: show or hide an entry from the players. */
export async function setRevealed(
  dungeonId: string,
  sub: RevealableSub,
  id: string,
  revealed: boolean
) {
  await updateDoc(doc(db, "dungeons", dungeonId, sub, id), {
    revealed,
    revealedAt: revealed ? serverTimestamp() : deleteField(),
  })
  await keepDungeon(dungeonId)
}

/** Revealed in the last three days: players get a "New" tag. */
export const NEW_REVEAL_MS = 3 * 24 * 60 * 60 * 1000

export function isNewReveal(revealedAt: Timestamp | null) {
  if (!revealedAt) return false
  return Date.now() - revealedAt.toMillis() < NEW_REVEAL_MS
}
