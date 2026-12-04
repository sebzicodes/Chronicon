// A dungeon's lore and backstories (`dungeons/{id}/lore`), written by its
// master: world history, places and rumors (kind "lore"), and the pasts of
// its NPCs and other characters (kind "backstory"). Mirrored in
// firestore.rules.

import type { Timestamp } from "firebase/firestore"

import { readVisibility, type Visibility } from "@/lib/visibility"

export type LoreKind = "lore" | "backstory"

export const LORE_KINDS: Record<
  LoreKind,
  {
    title: string
    singular: string
    titleLabel: string
    titlePlaceholder: string
    bodyPlaceholder: string
    empty: string
  }
> = {
  lore: {
    title: "Lore",
    singular: "lore entry",
    titleLabel: "Title",
    titlePlaceholder: "The night the abbey sank",
    bodyPlaceholder: "History, places, legends, rumors…",
    empty: "No lore yet. What do the old songs say about this place?",
  },
  backstory: {
    title: "Backstories",
    singular: "backstory",
    titleLabel: "Whose backstory",
    titlePlaceholder: "A name, e.g. one of this dungeon's NPCs",
    bodyPlaceholder: "Where they come from, what they want, what they hide…",
    empty: "No backstories yet. Who are the people behind this world?",
  },
}

export const LORE_TITLE_MAX = 100
export const LORE_BODY_MAX = 5000

export function isLoreKind(value: unknown): value is LoreKind {
  return value === "lore" || value === "backstory"
}

export type LoreEntry = {
  id: string
  kind: LoreKind
  title: string
  body: string
  visibility: Visibility
  /** Shown to the dungeon's players (lib/reveal.ts). */
  revealed: boolean
  revealedAt: Timestamp | null
  createdAt: Timestamp | null
}

export function readLoreEntry(
  id: string,
  data: Record<string, unknown>
): LoreEntry {
  return {
    id,
    kind: isLoreKind(data.kind) ? data.kind : "lore",
    title: String(data.title ?? ""),
    body: String(data.body ?? ""),
    visibility: readVisibility(data.visibility),
    revealed: data.revealed === true,
    revealedAt: (data.revealedAt as Timestamp | undefined) ?? null,
    createdAt: (data.createdAt as Timestamp | undefined) ?? null,
  }
}

/** Returns an error message, or null when the fields can be saved. */
export function validateLore(title: string, body: string) {
  if (!title.trim()) return "Give it a title."
  if (title.trim().length > LORE_TITLE_MAX)
    return `Keep the title under ${LORE_TITLE_MAX} characters.`
  if (!body.trim()) return "Write something first."
  if (body.trim().length > LORE_BODY_MAX)
    return `Keep it under ${LORE_BODY_MAX} characters.`
  return null
}
