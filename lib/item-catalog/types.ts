import type { ItemCategoryId } from "@/lib/items"

/** [name, description, effects?] — stats are derived (see ./index.ts). */
export type CatalogEntry = readonly [
  name: string,
  description: string,
  effects?: string,
]

type E = CatalogEntry

/**
 * One category's items, by rarity. The tuple lengths enforce the counts in
 * lib/rarity.ts (6 / 5 / 4 / 3 / 2 / 1): the rarer, the fewer.
 */
export type RarityTiers = {
  broken: readonly [E, E, E, E, E, E]
  poor: readonly [E, E, E, E, E]
  standard: readonly [E, E, E, E]
  rare: readonly [E, E, E]
  legendary: readonly [E, E]
  mythical: readonly [E]
}

/** Every catalog category for one world type. */
export type WorldCatalog = Record<Exclude<ItemCategoryId, "other">, RarityTiers>
