// Structured dungeon items. Stored in `dungeons/{id}/items` — see
// documentation/firestore-schema.md and firestore.rules (which re-checks these
// same constraints).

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
}

export const EMPTY_ITEM_FORM: ItemFormValues = {
  name: "",
  description: "",
  durability: "",
  strength: "",
  effects: "",
  lore: "",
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
  }
}

export function isItemFormEmpty(form: ItemFormValues) {
  return Object.values(form).every((value) => !value.trim())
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
    },
  }
}

/** Just the stored fields — drops ids, timestamps, or anything else extra. */
export function pickItemFields(item: ItemFields): ItemFields {
  return {
    name: item.name,
    description: item.description,
    durability: item.durability,
    strength: item.strength,
    effects: item.effects,
    lore: item.lore,
  }
}
