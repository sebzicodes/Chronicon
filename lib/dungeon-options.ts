// Option lists for the dungeon creation wizard (rule systems live in
// lib/systems.ts). Stored on the dungeon doc by
// `id` (see documentation/firestore-schema.md), so ids must stay stable even
// if labels/descriptions change.

export type DungeonTypeId =
  "medieval" | "post-apocalyptic" | "modern-day" | "future-civ" | "type-2-civ"

type Option<Id extends string> = {
  id: Id
  label: string
  description: string
}

type DisabledOption = {
  id: string
  label: string
  description: string
  disabled: true
}

export const DUNGEON_TYPES: (Option<DungeonTypeId> & {
  /** Which word the "technology/magic" step uses for this setting. */
  powerSystem: "Magic" | "Technology"
})[] = [
  {
    id: "medieval",
    label: "Medieval",
    description: "Swords, castles, and old magic.",
    powerSystem: "Magic",
  },
  {
    id: "post-apocalyptic",
    label: "Post-apocalyptic",
    description: "Scavenged gear in the ruins of what came before.",
    powerSystem: "Technology",
  },
  {
    id: "modern-day",
    label: "Modern day",
    description: "The world as we know it — or close to it.",
    powerSystem: "Technology",
  },
  {
    id: "future-civ",
    label: "Future civilization",
    description: "Advanced cities, starships, and synthetic life.",
    powerSystem: "Technology",
  },
  {
    id: "type-2-civ",
    label: "Type II civilization",
    description: "A civilization that harnesses the full power of its star.",
    powerSystem: "Technology",
  },
]

export const DUNGEON_TYPE_CREATE_NEW: DisabledOption = {
  id: "create-new",
  label: "Create new",
  description: "Design your own setting. Coming soon.",
  disabled: true,
}

export function dungeonTypeById(id: string | undefined) {
  return DUNGEON_TYPES.find((type) => type.id === id)
}

/** "Magic" for fantasy settings, "Technology" otherwise. */
export function powerSystemLabel(typeId: string | undefined) {
  return dungeonTypeById(typeId)?.powerSystem ?? "Technology / magic"
}
