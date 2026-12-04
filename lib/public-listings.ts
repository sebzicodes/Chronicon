// Public listings (Browse): every kind of thing people make, listed when
// its owner set it to Public (lib/visibility.ts). firestore.rules already
// let anyone signed in query `visibility == "public"` on each of these
// collections. One entry per category; app/browse/ renders them.

import type { Timestamp } from "firebase/firestore"

import {
  ENTITY_KINDS,
  sheetSummary,
  toLibraryEntity,
  type EntityKind,
} from "@/lib/entities"
import {
  itemCategoryLabel,
  itemKindInfo,
  pickItemFields,
  toLibraryItem,
  type ItemKind,
} from "@/lib/items"
import { readLibraryLore } from "@/lib/library-lore"
import { mapCopyFields, toGameMap, type GameMap } from "@/lib/maps"
import type { Rarity } from "@/lib/rarity"
import { isSystemId, type SystemId } from "@/lib/systems"
import { isWorldId, type WorldId } from "@/lib/worlds"

export type PublicCategoryId =
  | "dungeons"
  | "characters"
  | "npcs"
  | "creatures"
  | "items"
  | "maps"
  | "lore"
  | "backstories"

/** One public entry, the same shape whatever it is. */
export type PublicEntry = {
  id: string
  name: string
  /** Who made it (uid). */
  owner: string
  href: string
  /** One line under the name. */
  summary: string
  world?: WorldId
  system?: SystemId
  itemKind?: ItemKind
  rarity?: Rarity
  /** Lore and backstories: the full text (summary is cut short). */
  text?: string
  /** Maps get a thumbnail. */
  map?: GameMap
  /**
   * What "Save to my library" writes to the category's collection (owner,
   * private visibility and createdAt are added by saveLibraryCopy). None for
   * dungeons: those are opened and joined, not copied.
   */
  copy?: Record<string, unknown>
  createdAt: Timestamp | null
}

export type PublicCategory = {
  id: PublicCategoryId
  title: string
  body: string
  /** Firestore collection queried. */
  collection: string
  /** Extra equality filter (lore and backstories share `lore`). */
  where?: [string, string]
  /** Which filters the listing offers. */
  filters: ("world" | "system" | "itemKind" | "rarity")[]
  /** Your own library of this kind, for "Your …" links. */
  libraryHref: string
  read: (id: string, data: Record<string, unknown>) => PublicEntry | null
}

function timestamp(value: unknown) {
  return (value as Timestamp | undefined) ?? null
}

function entityCategory(
  kind: EntityKind,
  title: string,
  body: string
): PublicCategory {
  const info = ENTITY_KINDS[kind]
  return {
    id: info.collection,
    title,
    body,
    collection: info.collection,
    filters: ["world", "system"],
    libraryHref: `/libraries/${info.collection}`,
    read: (id, data) => {
      const e = toLibraryEntity(id, data)
      if (!e) return null
      return {
        id,
        name: e.name,
        owner: e.owner,
        href: `/libraries/${info.collection}/${id}`,
        summary: sheetSummary(kind, e.system, e.sheet, e.world),
        world: e.world,
        system: e.system,
        copy: {
          rating: e.rating,
          system: e.system,
          name: e.name,
          sheet: e.sheet,
          details: e.details,
          ...(e.world ? { world: e.world } : {}),
        },
        createdAt: e.createdAt,
      }
    },
  }
}

function loreCategory(
  kind: "lore" | "backstory",
  id: "lore" | "backstories",
  title: string,
  body: string
): PublicCategory {
  return {
    id,
    title,
    body,
    collection: "lore",
    where: ["kind", kind],
    filters: [],
    libraryHref: `/libraries/${id}`,
    read: (docId, data) => {
      const entry = readLibraryLore(docId, data)
      if (!entry.title) return null
      return {
        id: docId,
        name: entry.title,
        owner: entry.owner,
        href: `/libraries/${id}/${docId}`,
        summary:
          entry.body.length > 140
            ? `${entry.body.slice(0, 140).trimEnd()}…`
            : entry.body,
        text: entry.body,
        copy: {
          kind,
          title: entry.title,
          body: entry.body,
          rating: entry.rating,
        },
        createdAt: entry.createdAt ?? null,
      }
    },
  }
}

export const PUBLIC_CATEGORIES: PublicCategory[] = [
  {
    id: "dungeons",
    title: "Dungeons",
    body: "Whole worlds other DMs have shared: their story, lore, items and maps.",
    collection: "dungeons",
    filters: ["world", "system"],
    libraryHref: "/dungeons",
    read: (id, data) => {
      // Template previews nobody kept aren't real dungeons yet.
      if (data.draft === true || typeof data.name !== "string") return null
      const world = isWorldId(data.type) ? data.type : undefined
      const system = isSystemId(data.system) ? data.system : undefined
      const players = Array.isArray(data.players) ? data.players.length : 0
      return {
        id,
        name: data.name,
        owner: String(data.master ?? ""),
        href: `/dungeons/${id}`,
        summary:
          players === 0
            ? "No players yet"
            : `${players} ${players === 1 ? "player" : "players"}`,
        world,
        system,
        createdAt: timestamp(data.createdAt),
      }
    },
  },
  entityCategory(
    "character",
    "Characters",
    "Heroes other players have built, to read or copy into your library."
  ),
  entityCategory(
    "npc",
    "NPCs",
    "Shopkeepers, rivals and villains, ready to copy into your worlds."
  ),
  entityCategory(
    "creature",
    "Creatures",
    "Beasts and horrors from other people's bestiaries."
  ),
  {
    id: "items",
    title: "Items & gear",
    body: "Items, equipment, technology and artifacts, by kind and rarity.",
    collection: "items",
    filters: ["itemKind", "rarity"],
    libraryHref: "/libraries/items",
    read: (id, data) => {
      const item = toLibraryItem(id, data)
      if (!item) return null
      return {
        id,
        name: item.name,
        owner: item.owner,
        href: `/libraries/items/${id}`,
        summary: `${itemKindInfo(item.kind).label} · ${itemCategoryLabel(item.category)}`,
        itemKind: item.kind,
        rarity: item.rarity,
        copy: { ...pickItemFields(item), rating: item.rating },
        createdAt: item.createdAt,
      }
    },
  },
  {
    id: "maps",
    title: "Maps",
    body: "Cities, regions, worlds, star systems and galaxies.",
    collection: "maps",
    filters: ["world"],
    libraryHref: "/libraries/maps",
    read: (id, data) => {
      const map = toGameMap(id, data)
      if (!map || typeof data.owner !== "string") return null
      return {
        id,
        name: map.name,
        owner: data.owner,
        href: `/libraries/maps/${id}`,
        summary: map.description,
        world: map.world,
        map,
        copy: {
          ...mapCopyFields(map),
          sourceId: `public-${id}`,
          rating: data.rating === "mature" ? "mature" : "general",
        },
        createdAt: map.createdAt,
      }
    },
  },
  loreCategory(
    "lore",
    "lore",
    "Lore",
    "Histories, legends and world facts others have written."
  ),
  loreCategory(
    "backstory",
    "backstories",
    "Backstories",
    "Where other people's heroes and villains came from."
  ),
]

export function publicCategory(id: string | undefined) {
  return PUBLIC_CATEGORIES.find((c) => c.id === id)
}
