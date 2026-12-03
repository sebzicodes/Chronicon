// Strict mode: rules data from the System Reference Document 5.2 (CC BY 4.0,
// attribution in SRD_ATTRIBUTION in lib/systems.ts). Only content that is in
// the SRD belongs here: no non-SRD subclasses, species, monsters, spells or
// settings, and no Wizards of the Coast trademarks. Descriptions are written
// in our own words. See documentation/game-systems.md.

export type AbilityId = "str" | "dex" | "con" | "int" | "wis" | "cha"

export type Abilities = Record<AbilityId, number>

export const ABILITIES: { id: AbilityId; label: string; short: string }[] = [
  { id: "str", label: "Strength", short: "STR" },
  { id: "dex", label: "Dexterity", short: "DEX" },
  { id: "con", label: "Constitution", short: "CON" },
  { id: "int", label: "Intelligence", short: "INT" },
  { id: "wis", label: "Wisdom", short: "WIS" },
  { id: "cha", label: "Charisma", short: "CHA" },
]

export function abilityLabel(id: AbilityId) {
  return ABILITIES.find((a) => a.id === id)?.label ?? id
}

export type SkillId =
  | "acrobatics"
  | "animal-handling"
  | "arcana"
  | "athletics"
  | "deception"
  | "history"
  | "insight"
  | "intimidation"
  | "investigation"
  | "medicine"
  | "nature"
  | "perception"
  | "performance"
  | "persuasion"
  | "religion"
  | "sleight-of-hand"
  | "stealth"
  | "survival"

export const SKILLS: { id: SkillId; label: string; ability: AbilityId }[] = [
  { id: "acrobatics", label: "Acrobatics", ability: "dex" },
  { id: "animal-handling", label: "Animal Handling", ability: "wis" },
  { id: "arcana", label: "Arcana", ability: "int" },
  { id: "athletics", label: "Athletics", ability: "str" },
  { id: "deception", label: "Deception", ability: "cha" },
  { id: "history", label: "History", ability: "int" },
  { id: "insight", label: "Insight", ability: "wis" },
  { id: "intimidation", label: "Intimidation", ability: "cha" },
  { id: "investigation", label: "Investigation", ability: "int" },
  { id: "medicine", label: "Medicine", ability: "wis" },
  { id: "nature", label: "Nature", ability: "int" },
  { id: "perception", label: "Perception", ability: "wis" },
  { id: "performance", label: "Performance", ability: "cha" },
  { id: "persuasion", label: "Persuasion", ability: "cha" },
  { id: "religion", label: "Religion", ability: "int" },
  { id: "sleight-of-hand", label: "Sleight of Hand", ability: "dex" },
  { id: "stealth", label: "Stealth", ability: "dex" },
  { id: "survival", label: "Survival", ability: "wis" },
]

const ALL_SKILLS = SKILLS.map((s) => s.id)

export function skillById(id: string) {
  return SKILLS.find((s) => s.id === id)
}

export type Species = {
  id: string
  label: string
  size: string
  speed: number
  traits: string
}

export const SPECIES: Species[] = [
  {
    id: "dragonborn",
    label: "Dragonborn",
    size: "Medium",
    speed: 30,
    traits:
      "Draconic ancestry sets your breath weapon's damage type and a matching resistance. Darkvision.",
  },
  {
    id: "dwarf",
    label: "Dwarf",
    size: "Medium",
    speed: 30,
    traits:
      "Long-range darkvision, resistance to poison, extra hit points every level, and a knack for sensing stone.",
  },
  {
    id: "elf",
    label: "Elf",
    size: "Medium",
    speed: 30,
    traits:
      "Darkvision, an elven lineage that grants spells, resistance to being charmed, keen senses, and trance instead of sleep.",
  },
  {
    id: "gnome",
    label: "Gnome",
    size: "Small",
    speed: 30,
    traits:
      "Darkvision, advantage on mental saving throws, and a gnomish lineage with its own small magics.",
  },
  {
    id: "goliath",
    label: "Goliath",
    size: "Medium",
    speed: 35,
    traits:
      "Giant ancestry grants a boon, you can grow large for a time, and you carry and push like someone bigger.",
  },
  {
    id: "halfling",
    label: "Halfling",
    size: "Small",
    speed: 30,
    traits:
      "Brave, nimble enough to slip past larger creatures, lucky enough to reroll a natural 1, and naturally stealthy.",
  },
  {
    id: "human",
    label: "Human",
    size: "Medium or Small",
    speed: 30,
    traits:
      "Resourceful, skilled in one extra skill of your choice, and versatile enough to start with an extra feat.",
  },
  {
    id: "orc",
    label: "Orc",
    size: "Medium",
    speed: 30,
    traits:
      "Long-range darkvision, a burst of adrenaline, and the endurance to stay standing when you should fall.",
  },
  {
    id: "tiefling",
    label: "Tiefling",
    size: "Medium or Small",
    speed: 30,
    traits:
      "Darkvision, a fiendish legacy that grants resistance and spells, and an otherworldly presence.",
  },
]

export function speciesById(id: string | undefined) {
  return SPECIES.find((s) => s.id === id)
}

export type CharacterClass = {
  id: string
  label: string
  hitDie: number
  primary: string
  saves: [AbilityId, AbilityId]
  skillChoices: number
  skills: SkillId[]
  description: string
}

export const CLASSES: CharacterClass[] = [
  {
    id: "barbarian",
    label: "Barbarian",
    hitDie: 12,
    primary: "Strength",
    saves: ["str", "con"],
    skillChoices: 2,
    skills: [
      "animal-handling",
      "athletics",
      "intimidation",
      "nature",
      "perception",
      "survival",
    ],
    description: "A ferocious warrior who fights fueled by rage.",
  },
  {
    id: "bard",
    label: "Bard",
    hitDie: 8,
    primary: "Charisma",
    saves: ["dex", "cha"],
    skillChoices: 3,
    skills: ALL_SKILLS,
    description: "A performer whose words and music carry real magic.",
  },
  {
    id: "cleric",
    label: "Cleric",
    hitDie: 8,
    primary: "Wisdom",
    saves: ["wis", "cha"],
    skillChoices: 2,
    skills: ["history", "insight", "medicine", "persuasion", "religion"],
    description: "A priest who channels divine power to heal and smite.",
  },
  {
    id: "druid",
    label: "Druid",
    hitDie: 8,
    primary: "Wisdom",
    saves: ["int", "wis"],
    skillChoices: 2,
    skills: [
      "arcana",
      "animal-handling",
      "insight",
      "medicine",
      "nature",
      "perception",
      "religion",
      "survival",
    ],
    description: "A keeper of the wild who can take the shape of beasts.",
  },
  {
    id: "fighter",
    label: "Fighter",
    hitDie: 10,
    primary: "Strength or Dexterity",
    saves: ["str", "con"],
    skillChoices: 2,
    skills: [
      "acrobatics",
      "animal-handling",
      "athletics",
      "history",
      "insight",
      "intimidation",
      "perception",
      "persuasion",
      "survival",
    ],
    description: "A master of weapons, armor and battlefield tactics.",
  },
  {
    id: "monk",
    label: "Monk",
    hitDie: 8,
    primary: "Dexterity and Wisdom",
    saves: ["str", "dex"],
    skillChoices: 2,
    skills: [
      "acrobatics",
      "athletics",
      "history",
      "insight",
      "religion",
      "stealth",
    ],
    description:
      "A martial artist who turns inner focus into speed and strikes.",
  },
  {
    id: "paladin",
    label: "Paladin",
    hitDie: 10,
    primary: "Strength and Charisma",
    saves: ["wis", "cha"],
    skillChoices: 2,
    skills: [
      "athletics",
      "insight",
      "intimidation",
      "medicine",
      "persuasion",
      "religion",
    ],
    description: "A holy warrior bound by an oath.",
  },
  {
    id: "ranger",
    label: "Ranger",
    hitDie: 10,
    primary: "Dexterity and Wisdom",
    saves: ["str", "dex"],
    skillChoices: 3,
    skills: [
      "animal-handling",
      "athletics",
      "insight",
      "investigation",
      "nature",
      "perception",
      "stealth",
      "survival",
    ],
    description:
      "A hunter and scout of the wilds, with a touch of nature magic.",
  },
  {
    id: "rogue",
    label: "Rogue",
    hitDie: 8,
    primary: "Dexterity",
    saves: ["dex", "int"],
    skillChoices: 4,
    skills: [
      "acrobatics",
      "athletics",
      "deception",
      "insight",
      "intimidation",
      "investigation",
      "perception",
      "persuasion",
      "sleight-of-hand",
      "stealth",
    ],
    description: "A sneak and specialist who strikes where it hurts.",
  },
  {
    id: "sorcerer",
    label: "Sorcerer",
    hitDie: 6,
    primary: "Charisma",
    saves: ["con", "cha"],
    skillChoices: 2,
    skills: [
      "arcana",
      "deception",
      "insight",
      "intimidation",
      "persuasion",
      "religion",
    ],
    description: "A spellcaster with magic in their blood.",
  },
  {
    id: "warlock",
    label: "Warlock",
    hitDie: 8,
    primary: "Charisma",
    saves: ["wis", "cha"],
    skillChoices: 2,
    skills: [
      "arcana",
      "deception",
      "history",
      "intimidation",
      "investigation",
      "nature",
      "religion",
    ],
    description: "A wielder of magic granted by a pact with a powerful patron.",
  },
  {
    id: "wizard",
    label: "Wizard",
    hitDie: 6,
    primary: "Intelligence",
    saves: ["int", "wis"],
    skillChoices: 2,
    skills: [
      "arcana",
      "history",
      "insight",
      "investigation",
      "medicine",
      "nature",
      "religion",
    ],
    description: "A scholar of magic with a spellbook full of spells.",
  },
]

export function classById(id: string | undefined) {
  return CLASSES.find((c) => c.id === id)
}

export type Background = {
  id: string
  label: string
  /** The three abilities this background can raise. */
  abilities: [AbilityId, AbilityId, AbilityId]
  skills: [SkillId, SkillId]
  description: string
}

export const BACKGROUNDS: Background[] = [
  {
    id: "acolyte",
    label: "Acolyte",
    abilities: ["int", "wis", "cha"],
    skills: ["insight", "religion"],
    description: "You served in a temple.",
  },
  {
    id: "criminal",
    label: "Criminal",
    abilities: ["dex", "con", "int"],
    skills: ["sleight-of-hand", "stealth"],
    description: "You made a living on the wrong side of the law.",
  },
  {
    id: "sage",
    label: "Sage",
    abilities: ["con", "int", "wis"],
    skills: ["arcana", "history"],
    description: "You spent your early years among books and scholars.",
  },
  {
    id: "soldier",
    label: "Soldier",
    abilities: ["str", "dex", "con"],
    skills: ["athletics", "intimidation"],
    description: "You trained for war and served in the ranks.",
  },
]

export function backgroundById(id: string | undefined) {
  return BACKGROUNDS.find((b) => b.id === id)
}

export const ALIGNMENTS = [
  "Lawful Good",
  "Neutral Good",
  "Chaotic Good",
  "Lawful Neutral",
  "Neutral",
  "Chaotic Neutral",
  "Lawful Evil",
  "Neutral Evil",
  "Chaotic Evil",
  "Unaligned",
]

export const SIZES = ["Tiny", "Small", "Medium", "Large", "Huge", "Gargantuan"]

export const CREATURE_TYPES = [
  "Aberration",
  "Beast",
  "Celestial",
  "Construct",
  "Dragon",
  "Elemental",
  "Fey",
  "Fiend",
  "Giant",
  "Humanoid",
  "Monstrosity",
  "Ooze",
  "Plant",
  "Undead",
]

export const STANDARD_ARRAY = [15, 14, 13, 12, 10, 8]

export const POINT_BUY_BUDGET = 27
export const POINT_BUY_MIN = 8
export const POINT_BUY_MAX = 15
const POINT_BUY_COST: Record<number, number> = {
  8: 0,
  9: 1,
  10: 2,
  11: 3,
  12: 4,
  13: 5,
  14: 7,
  15: 9,
}

export function pointBuyCost(scores: Abilities) {
  return ABILITIES.reduce(
    (sum, { id }) => sum + (POINT_BUY_COST[scores[id]] ?? Infinity),
    0
  )
}

export const ABILITY_MIN = 1
export const ABILITY_MAX = 30

export function modifier(score: number) {
  return Math.floor((score - 10) / 2)
}

export function formatModifier(value: number) {
  return value >= 0 ? `+${value}` : `${value}`
}

export function proficiencyBonus(level: number) {
  return 2 + Math.floor((Math.max(1, level) - 1) / 4)
}

/**
 * Hit points: max hit die + CON at level 1, then the fixed average
 * (die / 2 + 1) + CON per level after that, at least 1 per level.
 */
export function maxHitPoints(hitDie: number, level: number, con: number) {
  const conMod = modifier(con)
  const first = Math.max(1, hitDie + conMod)
  const perLevel = Math.max(1, hitDie / 2 + 1 + conMod)
  return first + perLevel * (Math.max(1, level) - 1)
}

export const CHALLENGE_RATINGS: { id: string; xp: number; pb: number }[] = [
  ["0", 10],
  ["1/8", 25],
  ["1/4", 50],
  ["1/2", 100],
  ["1", 200],
  ["2", 450],
  ["3", 700],
  ["4", 1100],
  ["5", 1800],
  ["6", 2300],
  ["7", 2900],
  ["8", 3900],
  ["9", 5000],
  ["10", 5900],
  ["11", 7200],
  ["12", 8400],
  ["13", 10000],
  ["14", 11500],
  ["15", 13000],
  ["16", 15000],
  ["17", 18000],
  ["18", 20000],
  ["19", 22000],
  ["20", 25000],
  ["21", 33000],
  ["22", 41000],
  ["23", 50000],
  ["24", 62000],
  ["25", 75000],
  ["26", 90000],
  ["27", 105000],
  ["28", 120000],
  ["29", 135000],
  ["30", 155000],
].map(([id, xp]) => {
  const value = crValue(id as string)
  return {
    id: id as string,
    xp: xp as number,
    pb: value < 5 ? 2 : 2 + Math.ceil((value - 4) / 4),
  }
})

function crValue(id: string) {
  const [n, d] = id.split("/").map(Number)
  return d ? n / d : n
}

export function challengeById(id: string | undefined) {
  return CHALLENGE_RATINGS.find((cr) => cr.id === id)
}

export const DEFAULT_SCORES: Abilities = {
  str: 10,
  dex: 10,
  con: 10,
  int: 10,
  wis: 10,
  cha: 10,
}

// ---- Stored sheet shapes -------------------------------------------------

export type ScoreMethod = "standard" | "point-buy" | "manual"

export type StrictCharacterSheet = {
  species: string
  class: string
  background: string
  level: number
  scoreMethod: ScoreMethod
  /** Scores before the background bonus. */
  baseScores: Abilities
  /** "2-1": +2 and +1; "1-1-1": +1 to all three background abilities. */
  bonusMode: "2-1" | "1-1-1"
  plus2: AbilityId | ""
  plus1: AbilityId | ""
  /** Final scores (base + background bonus). */
  abilities: Abilities
  /** Class skill picks; background skills are added on top. */
  classSkills: SkillId[]
  armorClass: number
  maxHp: number
  alignment: string
  backstory: string
}

export type StrictStatBlock = {
  size: string
  creatureType: string
  alignment: string
  armorClass: number
  hitPoints: number
  speed: string
  abilities: Abilities
  challenge: string
  traits: string
  actions: string
  description: string
}

/** Background bonus for each ability, from the bonus choice. */
export function backgroundBonuses(
  sheet: Pick<
    StrictCharacterSheet,
    "background" | "bonusMode" | "plus2" | "plus1"
  >
): Partial<Abilities> {
  const background = backgroundById(sheet.background)
  if (!background) return {}
  if (sheet.bonusMode === "1-1-1") {
    return Object.fromEntries(background.abilities.map((a) => [a, 1]))
  }
  const bonus: Partial<Abilities> = {}
  if (sheet.plus2) bonus[sheet.plus2] = 2
  if (sheet.plus1) bonus[sheet.plus1] = (bonus[sheet.plus1] ?? 0) + 1
  return bonus
}

export function finalScores(base: Abilities, bonus: Partial<Abilities>) {
  return Object.fromEntries(
    ABILITIES.map(({ id }) => [id, Math.min(20, base[id] + (bonus[id] ?? 0))])
  ) as Abilities
}

/** All skill proficiencies: background skills plus class picks. */
export function allSkills(
  sheet: Pick<StrictCharacterSheet, "background" | "classSkills">
) {
  const background = backgroundById(sheet.background)
  return Array.from(
    new Set([...(background?.skills ?? []), ...sheet.classSkills])
  )
}
