"use client"

import Link from "next/link"
import { useRef, useState, type KeyboardEvent } from "react"

import { ItemCatalogPicker } from "@/components/item-catalog-picker"
import { RarityTag, rarityGlowClass } from "@/components/rarity"
import { Tag } from "@/components/form-fields"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  PublicWordsWarning,
  VisibilityPicker,
  VisibilityTag,
} from "@/components/visibility"
import {
  EMPTY_ITEM_FORM,
  ITEM_CATEGORIES,
  itemCategoryLabel,
  itemFieldLabels,
  itemKindInfo,
  kindsForWorld,
  type ItemKind,
  isItemFormEmpty,
  itemToForm,
  parseItemForm,
  type Item,
  type ItemFields,
  type ItemFormValues,
} from "@/lib/items"
import { RARITIES, type Rarity } from "@/lib/rarity"
import { cn } from "@/lib/utils"
import type { WorldId } from "@/lib/worlds"

const inputClass =
  "h-9 w-full rounded-md border border-border bg-background px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm"

const selectClass = inputClass

const textareaClass =
  "min-h-20 w-full rounded-md border border-border bg-background px-3 py-2 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm"

/**
 * "Add item" form with the list of items below it. Submitting adds the item to
 * the list and clears the form for the next one; "Edit" on a listed item loads
 * it back into the form. Storage is up to the parent: the creation wizard
 * keeps items in memory, the dungeon dashboard writes them to Firestore.
 *
 * With `catalog` set, an "Add from catalog" button opens the built-in item
 * catalog (components/item-catalog-picker.tsx) for that world type.
 *
 * Deliberately not a <form>: it's rendered inside the wizard's form, and forms
 * can't nest. Enter in a single-line field saves the item instead.
 */
export function ItemsEditor({
  items,
  onSave,
  onRemove,
  onUnsavedChange,
  visibilityNote,
  catalog,
  viewHref,
  startEditingId,
  extraTags,
  extraActions,
}: {
  items: Item[]
  /** `id` is set when editing an existing item, undefined when adding. */
  onSave: (item: ItemFields, id: string | undefined) => Promise<void> | void
  onRemove: (id: string) => Promise<void> | void
  /** Told whether the form currently holds unsaved input. */
  onUnsavedChange?: (hasUnsaved: boolean) => void
  /** Extra line under the privacy choice (who else sees dungeon items). */
  visibilityNote?: string
  /** Offer the built-in catalog; `world` undefined lets the user pick. */
  catalog?: { world: WorldId | undefined }
  /** Adds a View link to each listed item (items with their own page). */
  viewHref?: (item: Item) => string
  /** Opens with this item loaded into the form (e.g. "Edit" elsewhere). */
  startEditingId?: string
  /** More tags / buttons per listed item (e.g. the lobby's Reveal). */
  extraTags?: (item: Item) => React.ReactNode
  extraActions?: (item: Item) => React.ReactNode
}) {
  const [browsing, setBrowsing] = useState(false)
  // Which kind the list shows ("all" = everything).
  const [tab, setTab] = useState<ItemKind | "all">("all")
  const kinds = kindsForWorld(catalog?.world)
  const startItem = items.find((item) => item.id === startEditingId)
  const [form, setForm] = useState<ItemFormValues>(() =>
    startItem ? itemToForm(startItem) : EMPTY_ITEM_FORM
  )
  const [editingId, setEditingId] = useState<string | undefined>(startItem?.id)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const formRef = useRef<HTMLDivElement>(null)

  function setFormAndNotify(next: ItemFormValues) {
    setForm(next)
    onUnsavedChange?.(!isItemFormEmpty(next))
  }

  function set<K extends keyof ItemFormValues>(
    key: K,
    value: ItemFormValues[K]
  ) {
    setFormAndNotify({ ...form, [key]: value })
  }

  /** A blank form for the tab's kind. */
  function emptyForm(kind: ItemKind | "all" = tab): ItemFormValues {
    if (kind === "all" || kind === "item") return EMPTY_ITEM_FORM
    return {
      ...EMPTY_ITEM_FORM,
      kind,
      category: itemKindInfo(kind).categories[0],
    }
  }

  function setKind(kind: ItemKind) {
    const categories = itemKindInfo(kind).categories
    setFormAndNotify({
      ...form,
      kind,
      category: categories.includes(form.category)
        ? form.category
        : kind === "item"
          ? "other"
          : categories[0],
    })
  }

  function reset() {
    setFormAndNotify(emptyForm())
    setEditingId(undefined)
    setError(null)
  }

  async function save() {
    const parsed = parseItemForm(form)
    if (!parsed.ok) {
      setError(parsed.error)
      return
    }
    setSaving(true)
    setError(null)
    try {
      await onSave(parsed.item, editingId)
      reset()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
    } finally {
      setSaving(false)
    }
  }

  function startEditing(item: Item) {
    setFormAndNotify(itemToForm(item))
    setEditingId(item.id)
    setError(null)
    // Bring the form back into view on small screens.
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  async function remove(item: Item) {
    if (!window.confirm(`Remove ${item.name}?`)) return
    try {
      await onRemove(item.id)
      if (editingId === item.id) reset()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
    }
  }

  const labels = itemFieldLabels(form.kind, form.category)
  const shown = tab === "all" ? items : items.filter((i) => i.kind === tab)

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter" && event.target instanceof HTMLInputElement) {
      event.preventDefault()
      void save()
    }
  }

  return (
    <div className="flex flex-col gap-8">
      {catalog ? (
        <div className="flex flex-col gap-4">
          <Button
            type="button"
            variant="outline"
            className="self-start"
            aria-expanded={browsing}
            onClick={() => setBrowsing(!browsing)}
          >
            {browsing ? "Close catalog" : "Add from catalog"}
          </Button>
          {browsing ? (
            <div className="rounded-xl border border-border p-4">
              <ItemCatalogPicker
                world={catalog.world}
                initialKind={tab === "all" ? "equipment" : tab}
                onAdd={(item) => onSave(item, undefined)}
              />
            </div>
          ) : null}
        </div>
      ) : null}

      <div
        ref={formRef}
        onKeyDown={onKeyDown}
        className={cn(
          // scroll-mt clears the wizard's sticky header when scrolled to.
          "flex scroll-mt-40 flex-col gap-4 rounded-xl border bg-card p-4",
          editingId ? "border-primary" : "border-border"
        )}
      >
        <h3 className="font-heading font-semibold">
          {editingId
            ? `Edit ${itemKindInfo(form.kind).label.toLowerCase()}`
            : `Add ${itemKindInfo(form.kind).label.toLowerCase()}`}
        </h3>

        <div className="flex flex-col gap-1.5">
          <p className="text-sm font-medium">Kind</p>
          <div
            role="radiogroup"
            aria-label="Kind"
            className="grid grid-cols-2 gap-1 rounded-lg border border-border p-1 sm:grid-cols-4"
          >
            {kinds.map((kind) => (
              <button
                key={kind}
                type="button"
                role="radio"
                aria-checked={form.kind === kind}
                onClick={() => setKind(kind)}
                className={cn(
                  "rounded-md px-2 py-1.5 text-sm transition-colors",
                  form.kind === kind
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted"
                )}
              >
                {itemKindInfo(kind).label}
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            {itemKindInfo(form.kind).description}
          </p>
        </div>

        <Field label="Name" htmlFor="item-name">
          <input
            id="item-name"
            maxLength={100}
            value={form.name}
            onChange={(event) => set("name", event.target.value)}
            className={inputClass}
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Category" htmlFor="item-category">
            <select
              id="item-category"
              value={form.category}
              onChange={(event) =>
                set(
                  "category",
                  event.target.value as ItemFormValues["category"]
                )
              }
              className={selectClass}
            >
              {ITEM_CATEGORIES.filter((c) =>
                itemKindInfo(form.kind).categories.includes(c.id)
              ).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Rarity" htmlFor="item-rarity">
            <select
              id="item-rarity"
              value={form.rarity}
              onChange={(event) => set("rarity", event.target.value as Rarity)}
              className={selectClass}
            >
              {RARITIES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label={labels.durability} htmlFor="item-durability">
            <input
              id="item-durability"
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              value={form.durability}
              onChange={(event) => set("durability", event.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label={labels.strength} htmlFor="item-strength">
            <input
              id="item-strength"
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              value={form.strength}
              onChange={(event) => set("strength", event.target.value)}
              className={inputClass}
            />
          </Field>
        </div>

        <Field label="Description" htmlFor="item-description">
          <textarea
            id="item-description"
            value={form.description}
            onChange={(event) => set("description", event.target.value)}
            className={textareaClass}
          />
        </Field>

        <Field label="Effects" optional htmlFor="item-effects">
          <textarea
            id="item-effects"
            placeholder="e.g. +2 to fire damage, glows near undead"
            value={form.effects}
            onChange={(event) => set("effects", event.target.value)}
            className={textareaClass}
          />
        </Field>

        <Field
          label={labels.lore}
          optional={form.kind !== "artifact"}
          htmlFor="item-lore"
        >
          <textarea
            id="item-lore"
            placeholder={labels.lorePlaceholder}
            value={form.lore}
            onChange={(event) => set("lore", event.target.value)}
            className={textareaClass}
          />
        </Field>

        <div className="flex flex-col gap-1.5">
          <p className="text-sm font-medium">Who can see this</p>
          <VisibilityPicker
            value={form.visibility}
            onChange={(visibility) => set("visibility", visibility)}
            extraNote={visibilityNote}
          />
          <PublicWordsWarning
            visibility={form.visibility}
            text={[form.name, form.description, form.effects, form.lore].join(
              "\n"
            )}
          />
        </div>

        {error ? <p className="text-sm text-destructive">{error}</p> : null}

        <div className="flex justify-end gap-2">
          {editingId || !isItemFormEmpty(form) ? (
            <Button
              type="button"
              variant="outline"
              onClick={reset}
              disabled={saving}
            >
              {editingId ? "Cancel edit" : "Clear"}
            </Button>
          ) : null}
          <Button type="button" onClick={save} disabled={saving}>
            {saving ? "Saving…" : editingId ? "Save item" : "Add item"}
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="font-heading font-semibold">
          Items &amp; gear{items.length > 0 ? ` (${items.length})` : ""}
        </h3>
        {items.length > 0 ? (
          <div className="flex flex-wrap gap-1.5" role="tablist">
            {(["all", ...kinds] as const).map((id) => {
              const count =
                id === "all"
                  ? items.length
                  : items.filter((i) => i.kind === id).length
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={tab === id}
                  onClick={() => {
                    setTab(id)
                    // A fresh form follows the tab's kind.
                    if (!editingId && isItemFormEmpty(form))
                      setFormAndNotify(emptyForm(id))
                  }}
                  className={cn(
                    "rounded-full border px-3 py-1 text-sm",
                    tab === id
                      ? "border-primary bg-primary/10"
                      : "border-border hover:bg-muted"
                  )}
                >
                  {id === "all" ? "All" : itemKindInfo(id).plural} ({count})
                </button>
              )
            })}
          </div>
        ) : null}
        {shown.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {items.length === 0
              ? "Nothing yet. Add your first one above."
              : `No ${tab === "all" ? "items" : itemKindInfo(tab).plural.toLowerCase()} yet.`}
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {shown.map((item) => (
              <li
                key={item.id}
                className={cn(
                  "flex flex-col gap-2 rounded-xl border bg-card p-4",
                  rarityGlowClass(item.rarity),
                  // Ring, not border: the border carries the rarity color.
                  item.id === editingId &&
                    "ring-2 ring-primary ring-offset-2 ring-offset-background"
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium">{item.name}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {itemFieldLabels(item.kind, item.category).durability}{" "}
                      {item.durability} ·{" "}
                      {
                        itemFieldLabels(
                          item.kind,
                          item.category
                        ).strength.split(" (")[0]
                      }{" "}
                      {item.strength}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <RarityTag value={item.rarity} />
                      <Tag>{itemKindInfo(item.kind).label}</Tag>
                      {item.category !== "other" ? (
                        <Tag>{itemCategoryLabel(item.category)}</Tag>
                      ) : null}
                      {extraTags?.(item)}
                      <VisibilityTag value={item.visibility} />
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap justify-end gap-1">
                    {extraActions?.(item)}
                    {viewHref ? (
                      <Link
                        href={viewHref(item)}
                        className={buttonVariants({
                          variant: "outline",
                          size: "sm",
                        })}
                      >
                        View
                      </Link>
                    ) : null}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => startEditing(item)}
                    >
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => remove(item)}
                    >
                      Remove
                    </Button>
                  </div>
                </div>
                <p className="text-sm whitespace-pre-wrap">
                  {item.description}
                </p>
                {item.effects ? (
                  <p className="text-sm whitespace-pre-wrap">
                    <span className="font-medium">Effects: </span>
                    {item.effects}
                  </p>
                ) : null}
                {item.lore ? (
                  <p className="text-sm whitespace-pre-wrap text-muted-foreground italic">
                    {item.lore}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

function Field({
  label,
  htmlFor,
  optional,
  children,
}: {
  label: string
  htmlFor: string
  optional?: boolean
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
        {optional ? (
          <span className="font-normal text-muted-foreground"> (optional)</span>
        ) : null}
      </label>
      {children}
    </div>
  )
}
