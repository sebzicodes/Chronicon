// Ready-made characters, NPCs and creatures for the libraries' Templates
// pages (app/libraries/[kind]/templates): premade player characters
// (lib/character-templates.ts) and the built-in NPCs and beasts
// (lib/npc-catalog), set up for a rule system and world type.

import { characterTemplates } from "@/lib/character-templates"
import { sheetSummary, type EntityKind, type Sheet } from "@/lib/entities"
import { entityCatalog } from "@/lib/npc-catalog"
import type { SystemId } from "@/lib/systems"
import type { WorldId } from "@/lib/worlds"

export type EntityTemplate = {
  id: string
  name: string
  /** One line: the role (NPCs, creatures) or the build (characters). */
  summary: string
  system: SystemId
  world: WorldId
  sheet: Sheet
  details: Record<string, string>
}

export function entityTemplates(
  kind: EntityKind,
  system: SystemId,
  world: WorldId
): EntityTemplate[] {
  if (kind === "character")
    return characterTemplates(system, world).map((t) => ({
      id: t.id,
      name: t.name,
      summary: sheetSummary("character", system, t.sheet as Sheet, world),
      system,
      world,
      sheet: t.sheet as Sheet,
      details: {},
    }))
  return entityCatalog(kind, system, world).map((e) => ({
    id: e.id,
    name: e.name,
    summary: e.role,
    system,
    world,
    sheet: e.sheet as Sheet,
    details: e.details,
  }))
}

export function findTemplate(
  kind: EntityKind,
  system: SystemId,
  world: WorldId,
  id: string
) {
  return entityTemplates(kind, system, world).find((t) => t.id === id) ?? null
}
