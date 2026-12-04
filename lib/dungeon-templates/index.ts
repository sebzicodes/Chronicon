// Ready-made dungeons: one per world type (lib/dungeon-options.ts) for each
// rule system (lib/systems.ts), complete apart from the players: story,
// equipment, magic/technology, items, NPCs, creatures, lore and backstories.
// Picking one on the Dungeons dashboard creates the dungeon straight away
// (lib/create-from-template.ts) and opens its lobby. Content lives in
// ./strict.ts and ./creative.ts.

import { catalogFor, type CatalogItem } from "@/lib/item-catalog"
import type { DungeonTypeId } from "@/lib/dungeon-options"
import type { CreativeThreatSheet } from "@/lib/narrative"
import type { StrictStatBlock } from "@/lib/srd5"
import type { SystemId } from "@/lib/systems"

import type { MapFields } from "@/lib/maps"

import { CREATIVE } from "./creative"
import { TEMPLATE_MAPS } from "./maps"
import { STRICT } from "./strict"
import type { TemplateContent } from "./types"

export type { TemplateEntity, TemplateLore } from "./types"

export type DungeonTemplate = TemplateContent<
  StrictStatBlock | CreativeThreatSheet
> & {
  /** `{system}-{world}`. */
  id: string
  system: SystemId
  world: DungeonTypeId
}

const WORLD_ORDER: DungeonTypeId[] = [
  "medieval",
  "post-apocalyptic",
  "modern-day",
  "future-civ",
  "type-2-civ",
]

export const DUNGEON_TEMPLATES: DungeonTemplate[] = [
  ...WORLD_ORDER.map((world) => ({
    id: `strict-${world}`,
    system: "strict" as const,
    world,
    ...STRICT[world],
  })),
  ...WORLD_ORDER.map((world) => ({
    id: `creative-${world}`,
    system: "creative" as const,
    world,
    ...CREATIVE[world],
  })),
]

export function templatesFor(system: SystemId) {
  return DUNGEON_TEMPLATES.filter((t) => t.system === system)
}

export function templateById(id: string | null | undefined) {
  return DUNGEON_TEMPLATES.find((t) => t.id === id)
}

/** The template's catalog items (ids that no longer exist are skipped). */
export function templateItems(template: DungeonTemplate): CatalogItem[] {
  const catalog = catalogFor(template.world)
  return template.itemIds.flatMap((id) => {
    const item = catalog.find((c) => c.id === id)
    return item ? [item] : []
  })
}

/** The template's story maps, with its world filled in. */
export function templateMaps(template: DungeonTemplate): MapFields[] {
  return (TEMPLATE_MAPS[template.id] ?? []).map((map) => ({
    ...map,
    world: template.world,
  }))
}
