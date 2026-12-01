// Option lists for the dungeon creation wizard. Stored on the dungeon doc by
// `id` (see documentation/firestore-schema.md), so ids must stay stable even
// if labels/descriptions change.

export type DungeonTypeId =
  "medieval" | "post-apocalyptic" | "modern-day" | "future-civ" | "type-2-civ"

export type GameplayId = "story" | "balanced" | "calculated"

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

export const GAMEPLAY_MODES: Option<GameplayId>[] = [
  {
    id: "story",
    label: "Story based",
    description:
      "Tell the story together. Simple, easy-to-remember rolls (e.g. every die is a d10 with meanings attached). Gives the DM more control and asks more input of them.",
  },
  {
    id: "balanced",
    label: "Balanced",
    description:
      "A middle ground — some math where it matters, storytelling everywhere else.",
  },
  {
    id: "calculated",
    label: "Calculated",
    description:
      "Everything mathematically balanced, with different dice for different situations. More arithmetic, but much of it can be automated.",
  },
]

export const GAMEPLAY_CREATE_NEW: DisabledOption = {
  id: "create-new",
  label: "Create new game system",
  description: "Build your own rules. Coming soon.",
  disabled: true,
}

export function dungeonTypeById(id: string | undefined) {
  return DUNGEON_TYPES.find((type) => type.id === id)
}

export function gameplayById(id: string | undefined) {
  return GAMEPLAY_MODES.find((mode) => mode.id === id)
}

/** "Magic" for fantasy settings, "Technology" otherwise. */
export function powerSystemLabel(typeId: string | undefined) {
  return dungeonTypeById(typeId)?.powerSystem ?? "Technology / magic"
}
