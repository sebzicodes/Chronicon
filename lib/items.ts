// Structured items. Stored in `dungeons/{id}/items` (a dungeon's items) and
// the top-level `items` collection (the user's Items library) — see
// documentation/firestore-schema.md and firestore.rules (which re-checks these
// same constraints).

import type { Timestamp } from "firebase/firestore"

import { readRarity, type Rarity } from "@/lib/rarity"
import { readVisibility, type Visibility } from "@/lib/visibility"

/** Item categories. Ids are stored; mirrored in firestore.rules. */
export type ItemCategoryId =
  "weapons" | "armor" | "consumables" | "tools" | "relics" | "other"

export const ITEM_CATEGORIES: { id: ItemCategoryId; label: string }[] = [
  { id: "weapons", label: "Weapons" },
  { id: "armor", label: "Armor" },
  { id: "consumables", label: "Consumables" },
  { id: "tools", label: "Tools & gear" },
  { id: "relics", label: "Relics" },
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

  return {
    ok: true,
    item: {
      name,
      description,
      durability,
      strength,
      effects: form.effects.trim(),
      lore: form.lore.trim(),
      category: form.category,
      rarity: form.rarity,
      visibility: form.visibility,
    },
  }
}

/** Just the stored fields — drops ids, timestamps, or anything else extra. */
export function pickItemFields(
  item: Omit<ItemFields, "visibility" | "category" | "rarity"> & {
    visibility?: unknown
    category?: unknown
    rarity?: unknown
  }
): ItemFields {
  return {
    name: item.name,
    description: item.description,
    durability: item.durability,
    strength: item.strength,
    effects: item.effects,
    lore: item.lore,
    // Items made before categories and rarity existed are "other" and
    // standard.
    category: readItemCategory(item.category),
    rarity: readRarity(item.rarity),
    // Items made before the setting existed are private.
    visibility: readVisibility(item.visibility),
  }
}

/** An item in the user's Items library (top-level `items` collection). */
export type LibraryItem = Item & {
  owner: string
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
      category: data.category,
      rarity: data.rarity,
      visibility: data.visibility,
    }),
    id,
    owner: data.owner,
    createdAt: (data.createdAt as Timestamp | undefined) ?? null,
  }
}
