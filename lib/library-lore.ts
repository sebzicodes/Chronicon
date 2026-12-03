// The Lore library (top-level `lore` collection): entries the user owns and
// can reuse across dungeons, with the same fields as a dungeon's lore
// (lib/dungeon-lore.ts) plus `owner`. "Add to a dungeon" copies one into
// `dungeons/{id}/lore`. Mirrored in firestore.rules.

import { readLoreEntry, type LoreEntry } from "@/lib/dungeon-lore"

/** The kinds the library has pages for. */
export type LibraryLoreKind = "lore"

export const LIBRARY_LORE: Record<
  LibraryLoreKind,
  {
    href: string
    description: string
    /** The form's hint. */
    hint: string
    titlePlaceholder: string
    empty: string
  }
> = {
  lore: {
    href: "/libraries/lore",
    description:
      "Histories, legends and world facts. Write them once, then add them to any dungeon you run.",
    hint: "History, places, legends and rumors you can bring into any of your dungeons.",
    titlePlaceholder: "The night the abbey sank",
    empty: "No lore yet. What do the old songs say?",
  },
}

export function isLibraryLoreKind(value: unknown): value is LibraryLoreKind {
  return value === "lore"
}

export type LibraryLoreEntry = LoreEntry & { owner: string }

export function readLibraryLore(
  id: string,
  data: Record<string, unknown>
): LibraryLoreEntry {
  return { ...readLoreEntry(id, data), owner: String(data.owner ?? "") }
}
