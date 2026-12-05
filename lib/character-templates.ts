// Ready-made player characters (Libraries → Characters → Templates): six
// per rule system, each with a name and story for every world type. Strict
// ones are level 1 SRD 5.2 builds (standard array, background bonus, the
// builder's own math); creative ones use their playbook's suggested stats.
// The world renames species, classes and playbooks itself (lib/worlds.ts).
// All names and text are original.

import {
  type CreativeCharacterSheet,
  playbookById,
  type StatId,
} from "@/lib/narrative"
import {
  backgroundBonuses,
  classById,
  finalScores,
  maxHitPoints,
  modifier,
  type Abilities,
  type AbilityId,
  type SkillId,
  type StrictCharacterSheet,
} from "@/lib/srd5"
import type { WorldId } from "@/lib/worlds"

/** Per world, in WORLD order: medieval, post-apocalyptic, modern day, future civ, Type II civ. */
type PerWorld = [string, string, string, string, string]

const WORLD_INDEX: Record<WorldId, number> = {
  medieval: 0,
  "post-apocalyptic": 1,
  "modern-day": 2,
  "future-civ": 3,
  "type-2-civ": 4,
}

type StrictTemplate = {
  id: string
  names: PerWorld
  stories: PerWorld
  species: string
  class: string
  background: string
  /** Standard array, before the background bonus. */
  base: Abilities
  plus2: AbilityId
  plus1: AbilityId
  classSkills: SkillId[]
  /** null = unarmored (10 + DEX). */
  armorClass: number | null
  alignment: string
}

const STRICT: StrictTemplate[] = [
  {
    id: "pc-shieldbearer",
    names: [
      "Bram Holloway",
      "Dusk Kettering",
      "Marcus Hale",
      "Sergeant Ilya Voss",
      "Warden Tamsin Oru",
    ],
    stories: [
      "A former sergeant of the river guard who still keeps her old company's oath.",
      "Walked out of the last militia standoff alive and swore to keep the convoy roads open.",
      "Ex-Army, now working private security, and still the first one through the door.",
      "Discharged from the orbital marines after a mission went wrong; looking for a cause worth the armor.",
      "Sworn protector of a habitat ring that no longer needs her. She hasn't stopped standing guard.",
    ],
    species: "human",
    class: "fighter",
    background: "soldier",
    base: { str: 15, dex: 13, con: 14, int: 10, wis: 12, cha: 8 },
    plus2: "str",
    plus1: "con",
    classSkills: ["perception", "survival"],
    armorClass: 16,
    alignment: "Lawful Good",
  },
  {
    id: "pc-quickfingers",
    names: [
      "Pip Larkspur",
      "Wren Two-Locks",
      "Danny Sato",
      "Kit Marrow",
      "Nix Calloway",
    ],
    stories: [
      "Grew up picking purses on market day; now picks locks for better causes, mostly.",
      "Scavenger who can get into any sealed bunker, and out again before the floor gives.",
      "A getaway driver who decided to get away from the crew, too.",
      "Data thief who learned that the corporations remember every face.",
      "Smuggler between stations who knows every blind spot in a customs scan.",
    ],
    species: "halfling",
    class: "rogue",
    background: "criminal",
    base: { str: 8, dex: 15, con: 13, int: 14, wis: 12, cha: 10 },
    plus2: "dex",
    plus1: "int",
    classSkills: ["acrobatics", "deception", "investigation", "perception"],
    armorClass: 14,
    alignment: "Chaotic Neutral",
  },
  {
    id: "pc-scholar",
    names: [
      "Aelis Vantorre",
      "Professor Sable",
      "Dr. Nora Whitfield",
      "Archivist Evren Kade",
      "Lumen-of-Seven",
    ],
    stories: [
      "Left the tower library with one stolen book and a lot of questions about what's in it.",
      "Keeps the last working library on a solar trickle-charge, and trades knowledge for safe passage.",
      "A researcher who found something in the archives that someone very powerful wants buried.",
      "Reconstructs lost data cores and has started to see a pattern in what was deleted.",
      "A mind that studies the dead stars and the civilizations that built around them.",
    ],
    species: "elf",
    class: "wizard",
    background: "sage",
    base: { str: 8, dex: 13, con: 14, int: 15, wis: 12, cha: 10 },
    plus2: "int",
    plus1: "con",
    classSkills: ["investigation", "insight"],
    armorClass: null,
    alignment: "Neutral Good",
  },
  {
    id: "pc-keeper",
    names: [
      "Brother Torvald Ashe",
      "Mother Grit",
      "Father Luis Ortega",
      "Chaplain Hesper Lund",
      "Cantor Ilo Varr",
    ],
    stories: [
      "A temple healer who walked out of the cloister to tend the people the temple forgot.",
      "Runs the only clinic for fifty miles and still says grace over the canned peaches.",
      "A parish priest who has heard one confession too many about the same disappearance.",
      "Ship's chaplain who keeps the crew's spirits, and its secrets.",
      "Keeper of a faith older than the habitats, sung across the void in the old tongue.",
    ],
    species: "dwarf",
    class: "cleric",
    background: "acolyte",
    base: { str: 13, dex: 8, con: 14, int: 10, wis: 15, cha: 12 },
    plus2: "wis",
    plus1: "cha",
    classSkills: ["medicine", "persuasion"],
    armorClass: 15,
    alignment: "Lawful Good",
  },
  {
    id: "pc-pathfinder",
    names: [
      "Rook Thornwell",
      "Scout Harrow",
      "Jesse Running-Creek",
      "Ranger Tova Kell",
      "Tracker Senn Ahlo",
    ],
    stories: [
      "Knows the old forest roads better than the maps do, and the things that hunt along them.",
      "Leads caravans through the dead zones by reading the dust and the birds.",
      "A park ranger who keeps finding trails that weren't there the week before.",
      "Surveyor of frontier worlds, happiest a hundred kilometers from the nearest dome.",
      "Charts the wild biomes of a ring world where the ecology still hasn't settled.",
    ],
    species: "orc",
    class: "ranger",
    background: "soldier",
    base: { str: 12, dex: 15, con: 13, int: 10, wis: 14, cha: 8 },
    plus2: "dex",
    plus1: "con",
    classSkills: ["perception", "stealth", "survival"],
    armorClass: 14,
    alignment: "Neutral Good",
  },
  {
    id: "pc-songweaver",
    names: [
      "Lyra Finch",
      "Static Jo",
      "Rosa Delacroix",
      "Echo Marin",
      "Vesper Haal",
    ],
    stories: [
      "A wandering minstrel who collects the songs nobody else remembers.",
      "Pirate radio host broadcasting news, music and warnings to the settlements.",
      "A jazz singer with friends in every club and enemies in a few of them.",
      "Holo-performer whose shows hide messages for the resistance.",
      "Storyteller who carries the oral histories of a dozen colonies in her head.",
    ],
    species: "tiefling",
    class: "bard",
    background: "acolyte",
    base: { str: 8, dex: 14, con: 13, int: 10, wis: 12, cha: 15 },
    plus2: "cha",
    plus1: "wis",
    classSkills: ["performance", "persuasion", "deception"],
    armorClass: 13,
    alignment: "Chaotic Good",
  },
]

type CreativeTemplate = {
  id: string
  playbook: string
  moves: [string, string]
  names: PerWorld
  looks: PerWorld
  drive: string
  bonds: string
}

const CREATIVE: CreativeTemplate[] = [
  {
    id: "pc-c-vanguard",
    playbook: "vanguard",
    moves: ["shield-wall", "rally"],
    names: [
      "Garrick Stone",
      "Brick",
      "Tony Ruiz",
      "Commander Alé Prax",
      "Bulwark-9",
    ],
    looks: [
      "Dented plate, a battered round shield, and a laugh you hear across the field.",
      "Car-door shield, road-sign armor, and knuckles wrapped in old tape.",
      "Broad shoulders, a firefighter's jacket, and a calm voice in a crisis.",
      "Scuffed powered armor with a unit patch nobody recognizes any more.",
      "A towering frame of grown alloy, singing quietly to itself.",
    ],
    drive: "Nobody behind me gets hurt. Not again.",
    bonds:
      "I owe someone here my life.\nI don't trust the one who talks first.",
  },
  {
    id: "pc-c-shadow",
    playbook: "shadow",
    moves: ["vanish", "quick-hands"],
    names: ["Mira Vane", "Ghost", "Lena Cho", "Sly Okonkwo", "Whisper Tal"],
    looks: [
      "A gray cloak, soft boots, and eyes that never stop counting exits.",
      "Patchwork hood, soot-dark face, moves without a sound.",
      "Hoodie, earbuds in, always somewhere you didn't see her come from.",
      "Light-bending cloak and a voice modulator that never quite turns off.",
      "Shifting skin patterns that blend into any bulkhead.",
    ],
    drive: "Take back what was stolen from my family.",
    bonds:
      "Someone here knows my real name.\nI've stolen from one of you before.",
  },
  {
    id: "pc-c-sage",
    playbook: "sage",
    moves: ["well-read", "patch-up"],
    names: [
      "Master Odo Penn",
      "Doc Ember",
      "Priya Natarajan",
      "Dr. Fen Ashworth",
      "Archive-Mind Sefi",
    ],
    looks: [
      "Ink-stained fingers, spectacles on a chain, and a satchel too heavy with books.",
      "Welding goggles, a coat full of pockets, and a field kit of scavenged medicine.",
      "Rolled sleeves, a lanyard full of keycards, and a notebook full of theories.",
      "Lab coat over a flight suit, and a pet drone that hums when it's thinking.",
      "Translucent interface glyphs flicker around her hands as she reads the world.",
    ],
    drive: "Find out why the old world ended, before it happens again.",
    bonds:
      "I patched one of you up when nobody else would.\nI need someone here to keep a secret.",
  },
  {
    id: "pc-c-mystic",
    playbook: "mystic",
    moves: ["conduit", "listen"],
    names: [
      "Seren Moonwell",
      "Saint Ash",
      "Marisol Vega",
      "Oracle Kade Imari",
      "Voice-of-Deep-Space",
    ],
    looks: [
      "Braided silver hair, bare feet, and a staff carved with river stones.",
      "Ash-marked face and a necklace of bottle caps that clink when the spirits speak.",
      "Tarot cards in one pocket, a rosary in the other, and nightmares that come true.",
      "Neural implant glowing faintly behind one ear, eyes that see signal ghosts.",
      "A being of soft light who hears the hum between stars.",
    ],
    drive: "Answer the voice that's been calling me since I was a child.",
    bonds:
      "I saw one of you in a vision.\nSomeone here thinks I'm dangerous. They might be right.",
  },
  {
    id: "pc-c-envoy",
    playbook: "envoy",
    moves: ["silver-tongue", "contacts"],
    names: [
      "Lady Corin Ashby",
      "Mayor Dex",
      "Celeste Moreau",
      "Envoy Raff Ibsen",
      "Ambassador Quell",
    ],
    looks: [
      "Fine embroidered coat, a signet ring, and a smile that opens castle gates.",
      "Sun-faded suit jacket over armor plates, and a ledger of who owes whom.",
      "Tailored blazer, perfect hair, and a phone that never stops buzzing.",
      "Diplomatic sash, translator implants, and an easy, practiced charm.",
      "Shimmering formal robes that shift color to flatter whoever they speak to.",
    ],
    drive: "Make peace between two sides who'd rather burn it all down.",
    bonds:
      "I've promised one of you something I can't deliver.\nSomeone here could ruin my reputation.",
  },
  {
    id: "pc-c-wanderer",
    playbook: "wanderer",
    moves: ["pathfinder", "companion"],
    names: [
      "Fen Rowan",
      "Rivet Cross",
      "Sam Callahan",
      "Drift Okoye",
      "Nomad Kaia Sol",
    ],
    looks: [
      "Travel-worn cloak, a hunting bow, and a hawk that follows overhead.",
      "Sun-bleached poncho, goggles, and a dog called Rivet at heel.",
      "Hiking boots, a beat-up truck, and a mutt who rides shotgun.",
      "Long-range scout suit and a little survey drone that never leaves her side.",
      "Star-chart tattoos and a void-cat companion that can sense hull breaches.",
    ],
    drive: "Find a place worth calling home.",
    bonds:
      "I'm following one of you, and they don't know why.\nI owe someone here a debt from the road.",
  },
]

export type CharacterTemplate = {
  id: string
  name: string
  world: WorldId
  sheet: StrictCharacterSheet | CreativeCharacterSheet
}

function strictSheet(t: StrictTemplate, i: number): StrictCharacterSheet {
  const draft = {
    background: t.background,
    bonusMode: "2-1" as const,
    plus2: t.plus2,
    plus1: t.plus1,
  }
  const abilities = finalScores(t.base, backgroundBonuses(draft))
  return {
    species: t.species,
    class: t.class,
    level: 1,
    scoreMethod: "standard",
    baseScores: t.base,
    ...draft,
    abilities,
    classSkills: t.classSkills,
    armorClass: t.armorClass ?? 10 + modifier(abilities.dex),
    maxHp: maxHitPoints(classById(t.class)?.hitDie ?? 8, 1, abilities.con),
    alignment: t.alignment,
    backstory: t.stories[i],
  }
}

function creativeSheet(t: CreativeTemplate, i: number): CreativeCharacterSheet {
  const suggested = playbookById(t.playbook)?.suggested
  const stats = Object.fromEntries(
    (["might", "finesse", "wits", "heart", "spirit"] as StatId[]).map((s) => [
      s,
      suggested?.[s] ?? 0,
    ])
  ) as CreativeCharacterSheet["stats"]
  return {
    playbook: t.playbook,
    stats,
    moves: [...t.moves],
    look: t.looks[i],
    drive: t.drive,
    bonds: t.bonds,
    backstory: "",
  }
}

/** The premade characters for a rule system and world. */
export function characterTemplates(
  system: "strict" | "creative",
  world: WorldId
): CharacterTemplate[] {
  const i = WORLD_INDEX[world]
  return system === "strict"
    ? STRICT.map((t) => ({
        id: t.id,
        name: t.names[i],
        world,
        sheet: strictSheet(t, i),
      }))
    : CREATIVE.map((t) => ({
        id: t.id,
        name: t.names[i],
        world,
        sheet: creativeSheet(t, i),
      }))
}
