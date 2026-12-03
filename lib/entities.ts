// Library entities: characters, NPCs and creatures. Each one is built on a
// rule system (lib/systems.ts) and can only be used in dungeons running that
// same system. Stored in the top-level `characters`, `npcs` and `creatures`
// collections; see documentation/firestore-schema.md.

import type { Timestamp } from "firebase/firestore"

import {
  classById,
  speciesById,
  type StrictCharacterSheet,
  type StrictStatBlock,
} from "@/lib/srd5"
import {
  formatStat,
  playbookById,
  STATS,
  type CreativeCharacterSheet,
  type CreativeThreatSheet,
} from "@/lib/narrative"
import { isSystemId, type SystemId } from "@/lib/systems"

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
  sheet: Sheet
  createdAt: Timestamp | null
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
    sheet: (data.sheet ?? {}) as Sheet,
    createdAt: (data.createdAt as Timestamp | undefined) ?? null,
  }
}

/** One line describing a sheet, for lists. */
export function sheetSummary(kind: EntityKind, system: SystemId, sheet: Sheet) {
  try {
    if (kind === "character" && system === "strict") {
      const s = sheet as StrictCharacterSheet
      return [
        `Level ${s.level}`,
        speciesById(s.species)?.label,
        classById(s.class)?.label,
      ]
        .filter(Boolean)
        .join(" ")
    }
    if (kind === "character") {
      const s = sheet as CreativeCharacterSheet
      const best = [...STATS].sort((a, b) => s.stats[b.id] - s.stats[a.id])[0]
      return [
        playbookById(s.playbook)?.label,
        best ? `${best.label} ${formatStat(s.stats[best.id])}` : null,
      ]
        .filter(Boolean)
        .join(" · ")
    }
    if (system === "strict") {
      const s = sheet as StrictStatBlock
      return `${s.size} ${s.creatureType} · CR ${s.challenge} · AC ${s.armorClass} · HP ${s.hitPoints}`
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
