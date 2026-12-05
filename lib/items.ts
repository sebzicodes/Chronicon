// Structured items. Stored in `dungeons/{id}/items` (a dungeon's items) and
// the top-level `items` collection (the user's Items library) — see
// documentation/firestore-schema.md and firestore.rules (which re-checks these
// same constraints).

import type { Timestamp } from "firebase/firestore"

import { readRarity, type Rarity } from "@/lib/rarity"
import { readRating, type Rating } from "@/lib/moderation/publishing"
import { readVisibility, type Visibility } from "@/lib/visibility"

/**
 * What kind of thing it is. All four are built the same way (same fields,
 * catalog, rarity); the kind decides the categories and a few labels.
 * - equipment: anything you equip (weapons, armor, clothing, accessories)
 * - technology: man-made tech (any world: a DM can bring it into a medieval
 *   dungeon on purpose)
 * - artifact: relics and rare things that matter to the story (lore required)
 * - item: everything else (consumables, tools, materials, treasure)
 * Ids are stored; mirrored in firestore.rules.
 */
export type ItemKind = "item" | "equipment" | "technology" | "artifact"

/** Item categories, each belonging to one kind. Mirrored in firestore.rules. */
export type ItemCategoryId =
  | "weapons"
  | "armor"
  | "clothing"
  | "accessories"
  | "devices"
  | "cybernetics"
  | "vehicles"
  | "relics"
  | "heirlooms"
  | "consumables"
  | "tools"
  | "materials"
  | "treasure"
  | "other"

export const ITEM_KINDS: {
  id: ItemKind
  label: string
  plural: string
  description: string
  categories: ItemCategoryId[]
}[] = [
  {
    id: "item",
    label: "Item",
    plural: "Items",
    description: "Everything else: consumables, tools, materials, treasure.",
    categories: ["consumables", "tools", "materials", "treasure", "other"],
  },
  {
    id: "equipment",
    label: "Equipment",
    plural: "Equipment",
    description: "Anything a character equips: weapons, armor, clothing.",
    categories: ["weapons", "armor", "clothing", "accessories"],
  },
  {
    id: "technology",
    label: "Technology",
    plural: "Technology",
    description: "Man-made tech: devices, cybernetics, vehicles.",
    categories: ["devices", "cybernetics", "vehicles"],
  },
  {
    id: "artifact",
    label: "Artifact",
    plural: "Artifacts",
    description: "Relics and rare things that matter to the story.",
    categories: ["relics", "heirlooms"],
  },
]

export const ITEM_CATEGORIES: { id: ItemCategoryId; label: string }[] = [
  { id: "weapons", label: "Weapons" },
  { id: "armor", label: "Armor" },
  { id: "clothing", label: "Clothing" },
  { id: "accessories", label: "Accessories" },
  { id: "devices", label: "Devices" },
  { id: "cybernetics", label: "Cybernetics" },
  { id: "vehicles", label: "Vehicles" },
  { id: "relics", label: "Relics" },
  { id: "heirlooms", label: "Heirlooms" },
  { id: "consumables", label: "Consumables" },
  { id: "tools", label: "Tools & gear" },
  { id: "materials", label: "Materials" },
  { id: "treasure", label: "Treasure" },
  { id: "other", label: "Other" },
]

export function isItemCategory(value: unknown): value is ItemCategoryId {
  return ITEM_CATEGORIES.some((c) => c.id === value)
}

/** Reads a stored value; missing or unknown is "other". */
export function readItemCategory(value: unknown): ItemCategoryId {
  return isItemCategory(value) ? value : "other"
}

export function itemCategoryLabel(value: unknown) {
  return ITEM_CATEGORIES.find((c) => c.id === readItemCategory(value))!.label
}

export function isItemKind(value: unknown): value is ItemKind {
  return ITEM_KINDS.some((k) => k.id === value)
}

/** The kind a category belongs to. */
export function kindOfCategory(category: ItemCategoryId): ItemKind {
  return ITEM_KINDS.find((k) => k.categories.includes(category))!.id
}

/**
 * Reads a stored kind. Items saved before kinds existed get one from their
 * category (weapons/armor → equipment, relics → artifact, else item).
 */
export function readItemKind(value: unknown, category: ItemCategoryId) {
  return isItemKind(value) ? value : kindOfCategory(category)
}

export function itemKindInfo(kind: ItemKind) {
  return ITEM_KINDS.find((k) => k.id === kind)!
}

/**
 * Item kinds a dungeon can hold. Every kind, in every world: items have no
 * rule system, so a DM can add anything from any world type.
 */
export function kindsForWorld(): ItemKind[] {
  return ITEM_KINDS.map((k) => k.id)
}

/** Per-kind wording for the shared fields. */
export function itemFieldLabels(kind: ItemKind, category: ItemCategoryId) {
  return {
    durability: category === "consumables" ? "Uses" : "Durability",
    strength:
      kind === "equipment"
        ? "Strength (damage or protection)"
        : kind === "technology"
          ? "Power"
          : "Strength",
    lore: kind === "artifact" ? "Story significance" : "Lore",
    lorePlaceholder:
      kind === "artifact"
        ? "Why it matters: who made it, what it's tied to, what happens if it's found…"
        : "Where it came from, who carried it…",
  }
}

export type ItemFields = {
  name: string
  description: string
  /** Whole number, 0 or more. */
  durability: number
  /** Whole number, 0 or more. */
  strength: number
  /** Optional — "" when unset. */
  effects: string
  /** Optional — "" when unset. */
  lore: string
  kind: ItemKind
  category: ItemCategoryId
  /** lib/rarity.ts; missing on older items = standard. */
  rarity: Rarity
  /** Who can see it (lib/visibility.ts). */
  visibility: Visibility
}

export type Item = ItemFields & { id: string }

/** What the item form holds while typing (numbers are still strings). */
export type ItemFormValues = {
  name: string
  description: string
  durability: string
  strength: string
  effects: string
  lore: string
  kind: ItemKind
  category: ItemCategoryId
  rarity: Rarity
  visibility: Visibility
}

export const EMPTY_ITEM_FORM: ItemFormValues = {
  name: "",
  description: "",
  durability: "",
  strength: "",
  effects: "",
  lore: "",
  kind: "item",
  category: "other",
  rarity: "standard",
  visibility: "private",
}

export const ITEM_STAT_MAX = 9999

export function itemToForm(item: ItemFields): ItemFormValues {
  return {
    name: item.name,
    description: item.description,
    durability: String(item.durability),
    strength: String(item.strength),
    effects: item.effects,
    lore: item.lore,
    kind: item.kind,
    category: item.category,
    rarity: item.rarity,
    visibility: item.visibility,
  }
}

/** True when nothing's been typed (the pickers alone don't count). */
export function isItemFormEmpty(form: ItemFormValues) {
  return [
    form.name,
    form.description,
    form.durability,
    form.strength,
    form.effects,
    form.lore,
  ].every((value) => !value.trim())
}

function parseStat(value: string) {
  const trimmed = value.trim()
  if (!/^\d+$/.test(trimmed)) return null
  const number = Number(trimmed)
  return number <= ITEM_STAT_MAX ? number : null
}

/** Validates the form; returns either clean fields or an error message. */
export function parseItemForm(
  form: ItemFormValues
): { ok: true; item: ItemFields } | { ok: false; error: string } {
  const name = form.name.trim()
  const description = form.description.trim()
  const durability = parseStat(form.durability)
  const strength = parseStat(form.strength)

  if (!name) return { ok: false, error: "Give the item a name." }
  if (name.length > 100)
    return { ok: false, error: "Item names are 100 characters max." }
  if (!description) return { ok: false, error: "Describe the item." }
  if (durability === null)
    return {
      ok: false,
      error: `Durability must be a whole number from 0 to ${ITEM_STAT_MAX}.`,
    }
  if (strength === null)
    return {
      ok: false,
      error: `Strength must be a whole number from 0 to ${ITEM_STAT_MAX}.`,
    }
  if (form.kind === "artifact" && !form.lore.trim())
    return {
      ok: false,
      error: "Say why this artifact matters to the story.",
    }
  if (!itemKindInfo(form.kind).categories.includes(form.category))
    return { ok: false, error: "Pick a category for this kind." }

  return {
    ok: true,
    item: {
      name,
      description,
      durability,
      strength,
      effects: form.effects.trim(),
      lore: form.lore.trim(),
      kind: form.kind,
      category: form.category,
      rarity: form.rarity,
      visibility: form.visibility,
    },
  }
}

/** Just the stored fields — drops ids, timestamps, or anything else extra. */
export function pickItemFields(
  item: Omit<ItemFields, "visibility" | "kind" | "category" | "rarity"> & {
    visibility?: unknown
    kind?: unknown
    category?: unknown
    rarity?: unknown
  }
): ItemFields {
  const category = readItemCategory(item.category)
  return {
    name: item.name,
    description: item.description,
    durability: item.durability,
    strength: item.strength,
    effects: item.effects,
    lore: item.lore,
    // Items made before categories and rarity existed are "other" and
    // standard.
    category,
    kind: readItemKind(item.kind, category),
    rarity: readRarity(item.rarity),
    // Items made before the setting existed are private.
    visibility: readVisibility(item.visibility),
  }
}

/** An item in the user's Items library (top-level `items` collection). */
export type LibraryItem = Item & {
  owner: string
  /** General / Mature (lib/moderation/publishing.ts). */
  rating: Rating
  createdAt: Timestamp | null
}

/** Parses a library `items` doc; null if it's malformed. */
export function toLibraryItem(
  id: string,
  data: Record<string, unknown>
): LibraryItem | null {
  if (typeof data.owner !== "string" || typeof data.name !== "string")
    return null
  return {
    ...pickItemFields({
      name: data.name,
      description: String(data.description ?? ""),
      durability: Number(data.durability ?? 0),
      strength: Number(data.strength ?? 0),
      effects: String(data.effects ?? ""),
      lore: String(data.lore ?? ""),
      kind: data.kind,
      category: data.category,
      rarity: data.rarity,
      visibility: data.visibility,
    }),
    id,
    owner: data.owner,
    rating: readRating(data.rating),
    createdAt: (data.createdAt as Timestamp | undefined) ?? null,
  }
}
