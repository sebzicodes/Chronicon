// Maps: a named, scaled picture of a place with labelled markers. The
// picture itself is drawn from `seed` by components/map-view.tsx (no image
// uploads), so a map is just data: name, world, scale, description, seed and
// markers. Maps live in the Maps library (top-level `maps`, with `owner`)
// and in dungeons (`dungeons/{id}/maps`). Validation is mirrored in
// firestore.rules; see documentation/firestore-schema.md.

import type { Timestamp } from "firebase/firestore"

import type { DungeonTypeId } from "@/lib/dungeon-options"
import { readVisibility, type Visibility } from "@/lib/visibility"

/** How much a map covers, smallest to largest. */
export type MapScale = "city" | "region" | "world" | "system" | "galaxy"

export const MAP_SCALES: {
  id: MapScale
  label: string
  size: string
  description: string
}[] = [
  {
    id: "city",
    label: "City",
    size: "Small",
    description: "A town, a building or any one place to explore.",
  },
  {
    id: "region",
    label: "Region",
    size: "Medium",
    description: "The land around: roads, rivers and the places between.",
  },
  {
    id: "world",
    label: "World",
    size: "Large",
    description: "A whole planet: continents, seas and nations.",
  },
  {
    id: "system",
    label: "Solar system",
    size: "Extra large",
    description: "A star and everything that orbits it.",
  },
  {
    id: "galaxy",
    label: "Galaxy",
    size: "Max",
    description: "Spiral arms, star systems and the void between.",
  },
]

/**
 * Which scales make sense for each world type: no solar systems in a
 * medieval world, galaxies only for a star-spanning civilization.
 */
export const SCALES_BY_WORLD: Record<DungeonTypeId, MapScale[]> = {
  medieval: ["city", "region", "world"],
  "post-apocalyptic": ["city", "region", "world"],
  "modern-day": ["city", "region", "world"],
  "future-civ": ["city", "region", "world", "system"],
  "type-2-civ": ["city", "region", "world", "system", "galaxy"],
}

export function isMapScale(value: unknown): value is MapScale {
  return MAP_SCALES.some((s) => s.id === value)
}

export function mapScaleLabel(scale: MapScale) {
  return MAP_SCALES.find((s) => s.id === scale)!.label
}

/** What a marker stands for; decides its symbol. */
export type MarkerKind =
  "settlement" | "landmark" | "danger" | "site" | "planet" | "station" | "star"

export const MARKER_KINDS: MarkerKind[] = [
  "settlement",
  "landmark",
  "danger",
  "site",
  "planet",
  "station",
  "star",
]

export const MARKER_LABELS: Record<MarkerKind, string> = {
  settlement: "Settlement",
  landmark: "Landmark",
  danger: "Danger",
  site: "Place to explore",
  planet: "Planet",
  station: "Station",
  star: "Star",
}

/** A labelled point. x and y are percentages (0–100) of the map's size. */
export type MapMarker = {
  name: string
  x: number
  y: number
  kind: MarkerKind
  note?: string
}

export type MapFields = {
  name: string
  world: DungeonTypeId
  scale: MapScale
  description: string
  /** Drives the generated terrain; same seed, same picture. */
  seed: number
  markers: MapMarker[]
}

export type GameMap = MapFields & {
  id: string
  visibility: Visibility
  /** Dungeon maps only: shown to the players (lib/reveal.ts). */
  revealed: boolean
  revealedAt: Timestamp | null
  /** Where it came from: "catalog:{id}", "template", "library-{id}", "public-{id}". */
  sourceId: string | null
  createdAt: Timestamp | null
}

export type LibraryMap = GameMap & {
  owner: string
  /** General / Mature (library maps; lib/moderation/publishing.ts). */
  rating: "general" | "mature"
}

export const MAP_NAME_MAX = 100
export const MAP_DESCRIPTION_MAX = 2000
export const MAP_MARKERS_MAX = 40

const WORLD_IDS: DungeonTypeId[] = [
  "medieval",
  "post-apocalyptic",
  "modern-day",
  "future-civ",
  "type-2-civ",
]

function readMarker(value: unknown): MapMarker | null {
  if (!value || typeof value !== "object") return null
  const m = value as Record<string, unknown>
  if (typeof m.name !== "string" || typeof m.x !== "number") return null
  if (typeof m.y !== "number") return null
  const kind = MARKER_KINDS.includes(m.kind as MarkerKind)
    ? (m.kind as MarkerKind)
    : "site"
  return {
    name: m.name,
    x: m.x,
    y: m.y,
    kind,
    ...(typeof m.note === "string" && m.note ? { note: m.note } : {}),
  }
}

/** Parses a stored map; null if it's missing required fields. */
export function toGameMap(
  id: string,
  data: Record<string, unknown>
): LibraryMap | null {
  if (typeof data.name !== "string" || !isMapScale(data.scale)) return null
  const world = WORLD_IDS.includes(data.world as DungeonTypeId)
    ? (data.world as DungeonTypeId)
    : "medieval"
  return {
    id,
    owner: typeof data.owner === "string" ? data.owner : "",
    rating: data.rating === "mature" ? "mature" : "general",
    name: data.name,
    world,
    scale: data.scale,
    description: typeof data.description === "string" ? data.description : "",
    seed: typeof data.seed === "number" ? data.seed : 1,
    markers: Array.isArray(data.markers)
      ? data.markers.flatMap((m) => readMarker(m) ?? [])
      : [],
    visibility: readVisibility(data.visibility),
    revealed: data.revealed === true,
    revealedAt: (data.revealedAt as Timestamp | undefined) ?? null,
    sourceId: typeof data.sourceId === "string" ? data.sourceId : null,
    createdAt: (data.createdAt as Timestamp | undefined) ?? null,
  }
}

/** The fields written for a copy of a map (into a dungeon or a library). */
export function mapCopyFields(map: MapFields) {
  return {
    name: map.name,
    world: map.world,
    scale: map.scale,
    description: map.description,
    seed: map.seed,
    markers: map.markers.map((m) => ({
      name: m.name,
      x: m.x,
      y: m.y,
      kind: m.kind,
      ...(m.note ? { note: m.note } : {}),
    })),
  }
}

/** Shorthand for writing catalog markers. */
export function marker(
  name: string,
  x: number,
  y: number,
  kind: MarkerKind,
  note?: string
): MapMarker {
  return note ? { name, x, y, kind, note } : { name, x, y, kind }
}
