// Library entities: characters, NPCs and creatures. Each one is built on a
// rule system (lib/systems.ts) and can only be used in dungeons running that
// same system. Stored in the top-level `characters`, `npcs` and `creatures`
// collections; see documentation/firestore-schema.md.

import type { Timestamp } from "firebase/firestore"

import type { StrictCharacterSheet, StrictStatBlock } from "@/lib/srd5"
import {
  formatStat,
  STATS,
  type CreativeCharacterSheet,
  type CreativeThreatSheet,
} from "@/lib/narrative"
import { isSystemId, type SystemId } from "@/lib/systems"
import { readRating, type Rating } from "@/lib/moderation/publishing"
import { readVisibility, type Visibility } from "@/lib/visibility"
import { isWorldId, worldNames, type WorldId } from "@/lib/worlds"

export type EntityKind = "character" | "npc" | "creature"
export type EntityCollection = "characters" | "npcs" | "creatures"

export type EntityKindInfo = {
  kind: EntityKind
  collection: EntityCollection
  singular: string
  plural: string
  /** Mid-sentence forms ("character", but "NPC" stays capitalized). */
  singularLower: string
  pluralLower: string
  description: string
}

export const ENTITY_KINDS: Record<EntityKind, EntityKindInfo> = {
  character: {
    kind: "character",
    collection: "characters",
    singular: "Character",
    plural: "Characters",
    singularLower: "character",
    pluralLower: "characters",
    description:
      "Your player characters, ready to bring into any dungeon that runs the same rules.",
  },
  npc: {
    kind: "npc",
    collection: "npcs",
    singular: "NPC",
    plural: "NPCs",
    singularLower: "NPC",
    pluralLower: "NPCs",
    description: "Shopkeepers, rivals and allies to drop into your worlds.",
  },
  creature: {
    kind: "creature",
    collection: "creatures",
    singular: "Creature",
    plural: "Creatures",
    singularLower: "creature",
    pluralLower: "creatures",
    description: "A bestiary of everything that lurks in the dark.",
  },
}

export function kindFromCollection(collection: string | undefined) {
  return Object.values(ENTITY_KINDS).find((k) => k.collection === collection)
}

export type Sheet =
  | StrictCharacterSheet
  | StrictStatBlock
  | CreativeCharacterSheet
  | CreativeThreatSheet

export type LibraryEntity = {
  id: string
  owner: string
  system: SystemId
  name: string
  /** World type it was made for. Undefined for entities made before worlds. */
  world: WorldId | undefined
  sheet: Sheet
  /** World-specific answers (homeland, augmentations…), keyed by field id. */
  details: Record<string, string>
  /** Who can see it (lib/visibility.ts). */
  visibility: Visibility
  /** General / Mature (lib/moderation/publishing.ts). */
  rating: Rating
  createdAt: Timestamp | null
}

export function readDetails(value: unknown): Record<string, string> {
  if (!value || typeof value !== "object") return {}
  return Object.fromEntries(
    Object.entries(value).filter(
      (entry): entry is [string, string] => typeof entry[1] === "string"
    )
  )
}

/** Reads a library doc, or null if it's malformed. */
export function toLibraryEntity(
  id: string,
  data: Record<string, unknown>
): LibraryEntity | null {
  if (!isSystemId(data.system) || typeof data.name !== "string") return null
  return {
    id,
    owner: String(data.owner ?? ""),
    system: data.system,
    name: data.name,
    world: isWorldId(data.world) ? data.world : undefined,
    sheet: (data.sheet ?? {}) as Sheet,
    details: readDetails(data.details),
    visibility: readVisibility(data.visibility),
    rating: readRating(data.rating),
    createdAt: (data.createdAt as Timestamp | undefined) ?? null,
  }
}

/** One line describing a sheet, for lists, in the world's own terms. */
export function sheetSummary(
  kind: EntityKind,
  system: SystemId,
  sheet: Sheet,
  world?: string
) {
  const names = worldNames(world)
  try {
    if (kind === "character" && system === "strict") {
      const s = sheet as StrictCharacterSheet
      return [
        `Level ${s.level}`,
        s.species ? names.species(s.species).label : null,
        s.class ? names.class(s.class).label : null,
      ]
        .filter(Boolean)
        .join(" ")
    }
    if (kind === "character") {
      const s = sheet as CreativeCharacterSheet
      const best = [...STATS].sort((a, b) => s.stats[b.id] - s.stats[a.id])[0]
      return [
        s.playbook ? names.playbook(s.playbook).label : null,
        best ? `${names.stat(best.id)} ${formatStat(s.stats[best.id])}` : null,
      ]
        .filter(Boolean)
        .join(" · ")
    }
    if (system === "strict") {
      const s = sheet as StrictStatBlock
      return `${s.size} ${names.creatureType(s.creatureType)} · CR ${s.challenge} · AC ${s.armorClass} · HP ${s.hitPoints}`
    }
    const s = sheet as CreativeThreatSheet
    return [
      kind === "npc" && s.role ? s.role : null,
      `Harm ${s.harm}`,
      `Armor ${s.armor}`,
      `Deals ${s.damage}`,
    ]
      .filter(Boolean)
      .join(" · ")
  } catch {
    return ""
  }
}
