// Item rarity, from least to most valuable. Stored on items as `rarity`
// (missing = "standard", for items made before rarity existed). Ids are
// stored, so keep them stable; mirrored in firestore.rules.
//
// `catalogCount` is how many built-in items each catalog category holds at
// that rarity (lib/item-catalog): the rarer it is, the fewer there are. The
// catalog's types enforce these counts.

export type Rarity =
  "broken" | "poor" | "standard" | "rare" | "legendary" | "mythical"

export const RARITIES: {
  id: Rarity
  label: string
  description: string
  catalogCount: number
}[] = [
  {
    id: "broken",
    label: "Broken",
    description: "Barely works, if at all.",
    catalogCount: 6,
  },
  {
    id: "poor",
    label: "Poor",
    description: "Crude, cheap or worn out.",
    catalogCount: 5,
  },
  {
    id: "standard",
    label: "Standard",
    description: "Solid, everyday gear.",
    catalogCount: 4,
  },
  {
    id: "rare",
    label: "Rare",
    description: "Exceptional work with a special property.",
    catalogCount: 3,
  },
  {
    id: "legendary",
    label: "Legendary",
    description: "Famous, powerful and fought over.",
    catalogCount: 2,
  },
  {
    id: "mythical",
    label: "Mythical",
    description: "One of a kind. Stories are told about it.",
    catalogCount: 1,
  },
]

export const RARITY_IDS = RARITIES.map((r) => r.id)

export function isRarity(value: unknown): value is Rarity {
  return RARITIES.some((r) => r.id === value)
}

/** Reads a stored value; anything missing or unknown is standard. */
export function readRarity(value: unknown): Rarity {
  return isRarity(value) ? value : "standard"
}

export function rarityLabel(value: unknown) {
  return RARITIES.find((r) => r.id === readRarity(value))!.label
}

/** 0 for broken up to 5 for mythical, for sorting. */
export function rarityRank(value: unknown) {
  return RARITY_IDS.indexOf(readRarity(value))
}
