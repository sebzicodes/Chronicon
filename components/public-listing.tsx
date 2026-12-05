"use client"

import Link from "next/link"
import { useState } from "react"
import type { User } from "firebase/auth"

import { Tag, inputClass } from "@/components/form-fields"
import { MapView } from "@/components/map-view"
import { PersonAvatar, PersonName } from "@/components/person"
import { RarityTag, rarityGlowClass } from "@/components/rarity"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  PUBLIC_LISTING_LIMIT,
  usePublicListing,
} from "@/hooks/use-public-listing"
import { ITEM_KINDS, itemKindInfo, type ItemKind } from "@/lib/items"
import { saveLibraryCopy } from "@/lib/library-copy"
import type { PublicCategory, PublicEntry } from "@/lib/public-listings"
import { RARITIES, type Rarity } from "@/lib/rarity"
import { SYSTEMS, systemTag, type SystemId } from "@/lib/systems"
import { WORLDS, worldLabel, type WorldId } from "@/lib/worlds"
import { CONTENT_ACCENTS } from "@/lib/accents"
import { cn } from "@/lib/utils"

export type PublicFilters = {
  world?: WorldId | null
  system?: SystemId | null
  itemKind?: ItemKind | null
  rarity?: Rarity | null
}

/** How many cards show at first (and per "Show more") when `pageSize` is set. */
const DEFAULT_PAGE = 12

/**
 * Everyone's Public entries of one category (lib/public-listings.ts), with
 * a search box and the category's filters. Each card opens the entry's own
 * page, and "Save to my library" puts a private copy in yours.
 * `hideMine` leaves out your own (the library pages already list them);
 * `pageSize` shows that many at first with a "Show more" button.
 */
export function PublicListing({
  user,
  category,
  initial = {},
  hideMine = false,
  pageSize,
  onKindChange,
}: {
  user: User
  category: PublicCategory
  initial?: PublicFilters
  hideMine?: boolean
  pageSize?: number
  /** Items: tells the parent which kind is picked (for its heading). */
  onKindChange?: (kind: ItemKind | null) => void
}) {
  const listing = usePublicListing(category)
  const [search, setSearch] = useState("")
  const [world, setWorld] = useState(initial.world ?? null)
  const [system, setSystem] = useState(initial.system ?? null)
  const [itemKind, setItemKind] = useState(initial.itemKind ?? null)
  const [rarity, setRarity] = useState(initial.rarity ?? null)
  const [limit, setLimit] = useState(pageSize ?? Infinity)
  const noun = category.title.toLowerCase()

  const all =
    listing?.entries.filter((e) => !hideMine || e.owner !== user.uid) ?? []
  const needle = search.trim().toLowerCase()
  const shown = all.filter(
    (e) =>
      (!world || e.world === world) &&
      (!system || e.system === system) &&
      (!itemKind || e.itemKind === itemKind) &&
      (!rarity || e.rarity === rarity) &&
      (!needle ||
        e.name.toLowerCase().includes(needle) ||
        e.summary.toLowerCase().includes(needle))
  )
  const filtered = Boolean(world || system || itemKind || rarity || needle)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`Search player-made ${noun}`}
          aria-label={`Search player-made ${noun}`}
          className={inputClass}
        />
        {category.filters.includes("itemKind") ? (
          <Chips
            label="Kind"
            value={itemKind}
            onChange={(k) => {
              setItemKind(k)
              onKindChange?.(k)
            }}
            options={ITEM_KINDS.map((k) => ({ id: k.id, label: k.plural }))}
          />
        ) : null}
        {category.filters.includes("rarity") ? (
          <Chips
            label="Rarity"
            value={rarity}
            onChange={setRarity}
            options={RARITIES.map((r) => ({ id: r.id, label: r.label }))}
          />
        ) : null}
        {category.filters.includes("world") ? (
          <Chips
            label="World"
            value={world}
            onChange={setWorld}
            options={WORLDS.map((w) => ({ id: w.id, label: w.label }))}
          />
        ) : null}
        {category.filters.includes("system") ? (
          <Chips
            label="Rules"
            value={system}
            onChange={setSystem}
            options={SYSTEMS.map((s) => ({ id: s.id, label: s.label }))}
          />
        ) : null}
      </div>

      {!listing ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : listing.error ? (
        <p className="text-sm text-destructive">{listing.error}</p>
      ) : shown.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">
          {all.length === 0
            ? `No player-made ${noun} yet. Set one of yours to Public and it shows up here for everyone.`
            : "Nothing matches those filters."}
        </p>
      ) : (
        <>
          <p className="text-xs text-muted-foreground">
            {filtered
              ? `${shown.length} of ${all.length}`
              : listing.entries.length >= PUBLIC_LISTING_LIMIT
                ? `The newest ${all.length}`
                : `${all.length}`}{" "}
            player-made {noun}
          </p>
          <ul
            className={`grid gap-3 sm:grid-cols-2 accent-${CONTENT_ACCENTS[category.id]}`}
          >
            {shown.slice(0, limit).map((entry) => (
              <EntryCard
                key={entry.id}
                user={user}
                category={category}
                entry={entry}
              />
            ))}
          </ul>
          {shown.length > limit ? (
            <Button
              variant="outline"
              className="self-center"
              onClick={() => setLimit((l) => l + (pageSize ?? DEFAULT_PAGE))}
            >
              Show more ({shown.length - limit} left)
            </Button>
          ) : null}
        </>
      )}
    </div>
  )
}

function EntryCard({
  user,
  category,
  entry,
}: {
  user: User
  category: PublicCategory
  entry: PublicEntry
}) {
  const mine = entry.owner === user.uid
  return (
    <li
      className={cn(
        "flex flex-col gap-3 rounded-xl border border-border bg-card p-4 text-card-foreground",
        entry.rarity ? rarityGlowClass(entry.rarity) : "sec-section sec-top"
      )}
    >
      <Link href={entry.href} className="flex gap-3 hover:opacity-80">
        {entry.map ? (
          <div className="w-24 shrink-0 self-start overflow-hidden rounded-md">
            <MapView map={entry.map} labels={false} />
          </div>
        ) : null}
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <p className="truncate font-medium">{entry.name}</p>
          {entry.summary ? (
            <p className="line-clamp-2 text-sm text-muted-foreground">
              {entry.summary}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-1.5">
            {mine ? <Tag>Yours</Tag> : null}
            {entry.rarity ? <RarityTag value={entry.rarity} /> : null}
            {entry.itemKind ? (
              <Tag>{itemKindInfo(entry.itemKind).label}</Tag>
            ) : null}
            {entry.system ? <Tag>{systemTag(entry.system)}</Tag> : null}
            {entry.world ? <Tag>{worldLabel(entry.world)}</Tag> : null}
          </div>
          <div className="flex items-center gap-2 pt-1 text-xs text-muted-foreground">
            <PersonAvatar
              uid={entry.owner}
              fallback="?"
              className="size-5 text-[9px]"
            />
            <PersonName uid={entry.owner} fallback="Someone" />
          </div>
        </div>
      </Link>
      <div className="mt-auto flex flex-wrap gap-2 border-t border-border pt-3">
        <Link
          href={entry.href}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          {category.id === "dungeons" ? "Open" : "View"}
        </Link>
        {entry.copy && !mine ? (
          <SaveButton user={user} category={category} entry={entry} />
        ) : null}
      </div>
    </li>
  )
}

/** "Save to my library" → "Saved · Open yours" once the copy exists. */
function SaveButton({
  user,
  category,
  entry,
}: {
  user: User
  category: PublicCategory
  entry: PublicEntry
}) {
  const [state, setState] = useState<
    { status: "idle" | "saving" | "error" } | { status: "saved"; id: string }
  >({ status: "idle" })

  if (state.status === "saved") {
    return (
      <Link
        href={`${category.libraryHref}/${state.id}`}
        className={buttonVariants({ size: "sm", className: "ml-auto" })}
      >
        Saved · Open yours
      </Link>
    )
  }
  return (
    <Button
      size="sm"
      className="ml-auto"
      disabled={state.status === "saving"}
      onClick={async () => {
        setState({ status: "saving" })
        try {
          const id = await saveLibraryCopy(
            user.uid,
            category.collection,
            entry.copy!
          )
          setState({ status: "saved", id })
        } catch {
          setState({ status: "error" })
        }
      }}
    >
      {state.status === "saving"
        ? "Saving…"
        : state.status === "error"
          ? "Couldn't save · Try again"
          : "Save to my library"}
    </Button>
  )
}

function Chips<Id extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: Id | null
  onChange: (value: Id | null) => void
  options: { id: Id; label: string }[]
}) {
  const all: { id: Id | null; label: string }[] = [
    { id: null, label: "All" },
    ...options,
  ]
  return (
    <div
      className="flex flex-wrap items-center gap-2"
      role="group"
      aria-label={label}
    >
      <span className="w-14 shrink-0 text-xs text-muted-foreground">
        {label}
      </span>
      {all.map((o) => (
        <button
          key={o.id ?? "all"}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={cn(
            "rounded-full border px-3 py-1 text-sm",
            value === o.id
              ? "border-primary bg-primary/10"
              : "border-border hover:bg-muted"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

/**
 * The bottom of a library page: "Player-made …", everyone else's public
 * entries of that kind, ready to view or save into your library.
 */
export function PlayerMadeSection({
  user,
  category,
  initial,
}: {
  user: User
  category: PublicCategory
  initial?: PublicFilters
}) {
  const [kind, setKind] = useState(initial?.itemKind ?? null)
  const title = kind
    ? itemKindInfo(kind).plural.toLowerCase()
    : category.title.toLowerCase()
  return (
    <section className="flex flex-col gap-4 border-t border-border pt-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-semibold">
            Player-made {title}
          </h2>
          <p className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
            Made public by other players · save a copy to use it
          </p>
        </div>
        <Link
          href={`/browse/${category.id}`}
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          Open in Browse
        </Link>
      </div>
      <PublicListing
        user={user}
        category={category}
        initial={initial}
        hideMine
        pageSize={DEFAULT_PAGE}
        onKindChange={setKind}
      />
    </section>
  )
}
