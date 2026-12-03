// Chronicon's built-in NPCs (25) and beasts (10), ready for play. Each one
// has a Strict stat block and a Creative threat sheet, and loads with the
// name and role that fit the dungeon's world type. DMs add them to a
// dungeon from the lobby's NPC / Creature panels
// (components/dungeon-entity-list.tsx); a copy is stored like any other.

import type { EntityKind } from "@/lib/entities"
import type { CreativeThreatSheet } from "@/lib/narrative"
import type { StrictStatBlock } from "@/lib/srd5"
import type { SystemId } from "@/lib/systems"
import type { WorldId } from "@/lib/worlds"

import { CATALOG_BEASTS } from "./beasts"
import { CATALOG_NPCS } from "./npcs"
import type { CatalogEntityDef } from "./types"

const WORLD_INDEX: Record<WorldId, number> = {
  medieval: 0,
  "post-apocalyptic": 1,
  "modern-day": 2,
  "future-civ": 3,
  "type-2-civ": 4,
}

/** Stored as the copy's `sourceId`. */
export function catalogSourceId(id: string) {
  return `catalog:${id}`
}

export type CatalogEntity = {
  id: string
  name: string
  /** World-specific role, e.g. "Diner owner". */
  role: string
  system: SystemId
  world: WorldId
  details: Record<string, string>
  sheet: StrictStatBlock | CreativeThreatSheet
}

function resolve(
  def: CatalogEntityDef,
  kind: Exclude<EntityKind, "character">,
  system: SystemId,
  world: WorldId
): CatalogEntity {
  const i = WORLD_INDEX[world]
  const role = def.roles[i]
  const [str, dex, con, int, wis, cha] = def.strict.abilities
  const sheet: StrictStatBlock | CreativeThreatSheet =
    system === "strict"
      ? {
          ...def.strict,
          abilities: { str, dex, con, int, wis, cha },
          description: `${role}. ${def.description}`,
        }
      : {
          ...def.creative,
          tags: [...def.creative.tags],
          role: kind === "npc" ? role : "",
          description:
            kind === "npc" ? def.description : `${role}. ${def.description}`,
        }
  return {
    id: def.id,
    name: def.names[i],
    role,
    system,
    world,
    // Modern-day NPCs have an occupation field; the role fills it.
    details:
      kind === "npc" && world === "modern-day" ? { occupation: role } : {},
    sheet,
  }
}

/** The catalog's NPCs or beasts, set up for a rule system and world. */
export function entityCatalog(
  kind: Exclude<EntityKind, "character">,
  system: SystemId,
  world: WorldId
): CatalogEntity[] {
  const defs = kind === "npc" ? CATALOG_NPCS : CATALOG_BEASTS
  return defs.map((def) => resolve(def, kind, system, world))
}
