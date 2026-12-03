"use client"

import { useState } from "react"

import { selectClass } from "@/components/form-fields"
import { RarityTag, rarityGlowClass } from "@/components/rarity"
import { Button } from "@/components/ui/button"
import {
  CATALOG_CATEGORIES,
  catalogFor,
  type CatalogCategory,
  type CatalogItem,
} from "@/lib/item-catalog"
import { itemCategoryLabel, type ItemFields } from "@/lib/items"
import { RARITIES, type Rarity } from "@/lib/rarity"
import { cn } from "@/lib/utils"
import { WORLDS, worldLabel, type WorldId } from "@/lib/worlds"

/** Catalog item → the fields of a new (private) item. */
export function catalogItemFields({
  name,
  description,
  durability,
  strength,
  effects,
  lore,
  category,
  rarity,
}: CatalogItem): ItemFields {
  return {
    name,
    description,
    durability,
    strength,
    effects,
    lore,
    category,
    rarity,
    visibility: "private",
  }
}

function Chip({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1.5 text-sm transition-colors",
        pressed
          ? "border-primary bg-primary/10"
          : "border-border hover:bg-muted"
      )}
    >
      {children}
    </button>
  )
}

/**
 * Browse the built-in item catalog (lib/item-catalog) for one world type,
 * by category and rarity, and add copies. With no `world` (e.g. an older
 * dungeon without a type) the viewer picks one.
 */
export function ItemCatalogPicker({
  world: fixedWorld,
  onAdd,
  addLabel = "Add",
}: {
  world?: WorldId
  onAdd: (item: ItemFields) => Promise<void> | void
  addLabel?: string
}) {
  const [chosenWorld, setChosenWorld] = useState<WorldId>("medieval")
  const world = fixedWorld ?? chosenWorld
  const [category, setCategory] = useState<CatalogCategory>("weapons")
  const [rarity, setRarity] = useState<Rarity | "all">("all")
  const [added, setAdded] = useState<string[]>([])
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const items = catalogFor(world).filter(
    (item) =>
      item.category === category && (rarity === "all" || item.rarity === rarity)
  )

  async function add(item: CatalogItem) {
    setBusy(item.id)
    setError(null)
    try {
      await onAdd(catalogItemFields(item))
      setAdded((prev) => [...prev, item.id])
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {fixedWorld ? (
        <p className="text-sm text-muted-foreground">
          {worldLabel(world)} items. Added items are private copies you can
          edit.
        </p>
      ) : (
        <div className="flex flex-col gap-1.5">
          <label htmlFor="catalog-world" className="text-sm font-medium">
            World
          </label>
          <select
            id="catalog-world"
            value={world}
            onChange={(event) => setChosenWorld(event.target.value as WorldId)}
            className={selectClass}
          >
            {WORLDS.map((w) => (
              <option key={w.id} value={w.id}>
                {w.label}
              </option>
            ))}
          </select>
        </div>
      )}

      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Item category"
      >
        {CATALOG_CATEGORIES.map((id) => (
          <Chip
            key={id}
            pressed={category === id}
            onClick={() => setCategory(id)}
          >
            {itemCategoryLabel(id)}
          </Chip>
        ))}
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Rarity">
        {[{ id: "all" as const, label: "All rarities" }, ...RARITIES].map(
          (r) => (
            <Chip
              key={r.id}
              pressed={rarity === r.id}
              onClick={() => setRarity(r.id)}
            >
              {r.label}
            </Chip>
          )
        )}
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <ul className="flex flex-col gap-3">
        {items.map((item) => {
          const isAdded = added.includes(item.id)
          return (
            <li
              key={item.id}
              className={cn(
                "flex flex-col gap-2 rounded-xl border bg-card p-4",
                rarityGlowClass(item.rarity)
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium">{item.name}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Durability {item.durability} · Strength {item.strength}
                  </p>
                  <div className="mt-1.5">
                    <RarityTag value={item.rarity} />
                  </div>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant={isAdded ? "outline" : "default"}
                  disabled={busy === item.id}
                  onClick={() => add(item)}
                >
                  {busy === item.id
                    ? "Adding…"
                    : isAdded
                      ? "Add again"
                      : addLabel}
                </Button>
              </div>
              <p className="text-sm">{item.description}</p>
              {item.effects ? (
                <p className="text-sm">
                  <span className="font-medium">Effects: </span>
                  {item.effects}
                </p>
              ) : null}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
