// The Lore and Backstories libraries (top-level `lore` collection, told
// apart by `kind`): entries the user owns and
// can reuse across dungeons, with the same fields as a dungeon's lore
// (lib/dungeon-lore.ts) plus `owner`. "Add to a dungeon" copies one into
// `dungeons/{id}/lore`. Mirrored in firestore.rules.

import { readLoreEntry, type LoreEntry } from "@/lib/dungeon-lore"
import { readRating, type Rating } from "@/lib/moderation/publishing"

/** The kinds the library has pages for. */
export type LibraryLoreKind = "lore" | "backstory"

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
  backstory: {
    href: "/libraries/backstories",
    description:
      "Where your heroes and villains came from, and what they're running from. Add them to any dungeon you run.",
    hint: "Who someone was before the story began: where they come from, what they want, what they hide.",
    titlePlaceholder: "A name, e.g. one of your characters or NPCs",
    empty: "No backstories yet. Who are the people behind your stories?",
  },
}

export function isLibraryLoreKind(value: unknown): value is LibraryLoreKind {
  return value === "lore" || value === "backstory"
}

export type LibraryLoreEntry = LoreEntry & { owner: string; rating: Rating }

export function readLibraryLore(
  id: string,
  data: Record<string, unknown>
): LibraryLoreEntry {
  return {
    ...readLoreEntry(id, data),
    owner: String(data.owner ?? ""),
    rating: readRating(data.rating),
  }
}
