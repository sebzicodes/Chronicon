// Chronicon's built-in item catalog: for every world type (lib/worlds.ts)
// and item category (lib/items.ts), items at each rarity — the rarer, the
// fewer (counts in lib/rarity.ts, enforced by ./types.ts). DMs add catalog
// items to a dungeon as copies (components/item-catalog-picker.tsx), which
// they can then edit like any other item.
//
// Entries only hold names and text; durability and strength are derived
// from the category and rarity so they stay consistent.

import {
  kindOfCategory,
  type ItemCategoryId,
  type ItemFields,
} from "@/lib/items"
import { RARITIES, type Rarity } from "@/lib/rarity"
import type { WorldId } from "@/lib/worlds"

import { FUTURE_CIV } from "./future-civ"
import { MEDIEVAL } from "./medieval"
import { MODERN_DAY } from "./modern-day"
import { POST_APOCALYPTIC } from "./post-apocalyptic"
import { TYPE_2_CIV } from "./type-2-civ"
import type { CatalogSection, WorldCatalog } from "./types"

export type CatalogItem = Omit<ItemFields, "visibility"> & {
  /** Stable id: `{world}.{section}.{rarity}.{index}`. */
  id: string
  world: WorldId
}

const CATALOGS: Record<WorldId, WorldCatalog> = {
  medieval: MEDIEVAL,
  "post-apocalyptic": POST_APOCALYPTIC,
  "modern-day": MODERN_DAY,
  "future-civ": FUTURE_CIV,
  "type-2-civ": TYPE_2_CIV,
}

const CATALOG_SECTIONS: CatalogSection[] = [
  "weapons",
  "armor",
  "consumables",
  "tools",
  "relics",
]

// Baseline stats for a standard item in each category. For consumables,
// durability is the number of uses.
const BASE_STATS: Record<
  CatalogSection,
  { durability: number; strength: number }
> = {
  weapons: { durability: 60, strength: 20 },
  armor: { durability: 80, strength: 15 },
  consumables: { durability: 2, strength: 10 },
  tools: { durability: 50, strength: 4 },
  relics: { durability: 150, strength: 12 },
}

const RARITY_MULTIPLIER: Record<Rarity, number> = {
  broken: 0.15,
  poor: 0.5,
  standard: 1,
  rare: 1.8,
  legendary: 3.5,
  mythical: 7,
}

/** Small, stable per-item variation (±15%) so stats aren't all identical. */
function jitter(name: string) {
  let hash = 0
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) | 0
  return 0.85 + (Math.abs(hash) % 31) / 100
}

function stat(base: number, rarity: Rarity, name: string, min: number) {
  return Math.max(
    min,
    Math.min(9999, Math.round(base * RARITY_MULTIPLIER[rarity] * jitter(name)))
  )
}

/**
 * Where a source section lands. Outside medieval worlds, "tools" are
 * phones, datapads and scanners: Technology → Devices. Weapons and armor
 * are Equipment, relics are Artifacts, the rest are Items.
 */
function placeSection(section: CatalogSection, world: WorldId): ItemCategoryId {
  if (section === "tools" && world !== "medieval") return "devices"
  return section
}

function build(world: WorldId): CatalogItem[] {
  const catalog = CATALOGS[world]
  return CATALOG_SECTIONS.flatMap((section) =>
    RARITIES.flatMap(({ id: rarity }) =>
      catalog[section][rarity].map(([name, description, effects], index) => {
        const base = BASE_STATS[section]
        const category = placeSection(section, world)
        return {
          id: `${world}.${section}.${rarity}.${index}`,
          world,
          kind: kindOfCategory(category),
          category,
          rarity,
          name,
          description,
          effects: effects ?? "",
          lore: "",
          durability: stat(base.durability, rarity, name, 1),
          strength: stat(base.strength, rarity, name, 0),
        }
      })
    )
  )
}

const cache = new Map<WorldId, CatalogItem[]>()

/** Every catalog item for a world, by section, then rarity (low → high). */
export function catalogFor(world: WorldId): CatalogItem[] {
  let items = cache.get(world)
  if (!items) {
    items = build(world)
    cache.set(world, items)
  }
  return items
}
