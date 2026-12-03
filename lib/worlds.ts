// World flavor: what things are *called* in each world type. Mechanics come
// from the rule system (lib/srd5.ts, lib/narrative.ts) and are identical in
// every world; a world only renames options, adds world-specific detail
// fields, and suggests era-appropriate names. Stored ids never change, so
// a "wizard" is a Wizard in a medieval world and a Technomancer in a future
// one.
//
// All names and text here are original. Don't use names owned by other
// games, books or films (e.g. Netrunner, Pathfinder, Jedi, Vault Dweller).
// See documentation/game-systems.md.

import {
  DUNGEON_TYPES,
  dungeonTypeById,
  type DungeonTypeId,
} from "@/lib/dungeon-options"
import type { EntityKind } from "@/lib/entities"
import { PLAYBOOKS, STATS, type StatId } from "@/lib/narrative"
import { BACKGROUNDS, CLASSES, SKILLS, SPECIES, type SkillId } from "@/lib/srd5"

export type WorldId = DungeonTypeId

export const WORLDS = DUNGEON_TYPES

export function isWorldId(id: unknown): id is WorldId {
  return typeof id === "string" && WORLDS.some((w) => w.id === id)
}

export function worldLabel(id: string | undefined) {
  return dungeonTypeById(id)?.label ?? "Any world"
}

type Named = { label: string; blurb: string }

export type DetailField = { id: string; label: string; placeholder: string }

type WorldFlavor = {
  /** What strict mode's species / class / background steps are called. */
  terms: { species: string; class: string; background: string }
  species: Record<string, Named>
  classes: Record<string, Named>
  backgrounds: Record<string, Named>
  skills: Partial<Record<SkillId, string>>
  creatureTypes: Record<string, string>
  stats: Partial<Record<StatId, string>>
  playbooks: Record<string, Named>
  details: Record<EntityKind, DetailField[]>
  names: {
    given: string[]
    family: string[]
    creatureFirst: string[]
    creatureSecond: string[]
  }
}

// Medieval uses the base names, so its option maps are filled from the
// base data below.
const MEDIEVAL: WorldFlavor = {
  terms: { species: "Species", class: "Class", background: "Background" },
  species: {},
  classes: {},
  backgrounds: {},
  skills: {},
  creatureTypes: {},
  stats: {},
  playbooks: {},
  details: {
    character: [
      {
        id: "homeland",
        label: "Homeland",
        placeholder: "A mountain hold, a river town, a fallen kingdom…",
      },
      {
        id: "faith",
        label: "Faith or creed",
        placeholder: "The old gods, a knightly oath, nothing at all…",
      },
      {
        id: "heirloom",
        label: "Heirloom",
        placeholder: "Something you carry that once belonged to someone else.",
      },
    ],
    npc: [
      {
        id: "allegiance",
        label: "Allegiance",
        placeholder: "A lord, a guild, a temple, themselves…",
      },
      {
        id: "found",
        label: "Where to find them",
        placeholder: "The crossroads inn, the duke's court…",
      },
    ],
    creature: [
      {
        id: "habitat",
        label: "Habitat",
        placeholder: "Deep forest, barrow mounds, the sewers below the city…",
      },
      {
        id: "origin",
        label: "Origin",
        placeholder: "Bred by a mad alchemist, woken by a curse…",
      },
    ],
  },
  names: {
    given: [
      "Aldric",
      "Cedric",
      "Elowen",
      "Garran",
      "Isolde",
      "Maren",
      "Osric",
      "Rowena",
      "Tamsin",
      "Wulfric",
      "Edda",
      "Bertram",
      "Leofric",
      "Mirela",
    ],
    family: [
      "Ashford",
      "Blackwood",
      "Crowe",
      "Fairweather",
      "Holloway",
      "Ironside",
      "Marsh",
      "Thorne",
      "of Westmere",
      "the Bold",
      "Greymantle",
      "Oakhart",
    ],
    creatureFirst: [
      "Grave",
      "Thorn",
      "Bog",
      "Ash",
      "Barrow",
      "Briar",
      "Hollow",
      "Mire",
    ],
    creatureSecond: [
      "wight",
      "stalker",
      "maw",
      "drake",
      "hound",
      "crawler",
      "hag",
      "beast",
    ],
  },
}

const POST_APOCALYPTIC: WorldFlavor = {
  terms: { species: "Strain", class: "Trade", background: "Before" },
  species: {
    dragonborn: {
      label: "Scaleborn",
      blurb: "Mutants with scaled hide and a caustic breath gland.",
    },
    dwarf: {
      label: "Deepdweller",
      blurb:
        "Raised in bunkers and mines: tough, poison-hardened, at home underground.",
    },
    elf: {
      label: "Longlived",
      blurb: "A rare, slow-aging line who still remember the world before.",
    },
    gnome: {
      label: "Tinkerkin",
      blurb: "Small, sharp-minded scavengers with a gift for odd devices.",
    },
    goliath: {
      label: "Titanborn",
      blurb: "Towering giants of the wastes, grown huge on bad water.",
    },
    halfling: {
      label: "Scrapling",
      blurb: "Small, lucky survivors who slip through every crack.",
    },
    human: {
      label: "Survivor",
      blurb: "Ordinary people who somehow made it through.",
    },
    orc: {
      label: "Wasteblood",
      blurb: "Hardy raider stock, built to keep going.",
    },
    tiefling: {
      label: "Taintborn",
      blurb: "Marked by strange fallout, with uncanny eyes and gifts.",
    },
  },
  classes: {
    barbarian: {
      label: "Ravager",
      blurb: "Fury and scrap iron, and nothing left to lose.",
    },
    bard: {
      label: "Crier",
      blurb: "Songs, stories and radio static that move people.",
    },
    cleric: {
      label: "Preacher",
      blurb: "Keeper of a new faith that heals the faithful.",
    },
    druid: {
      label: "Wildwalker",
      blurb: "One with the mutated wilds, and able to become them.",
    },
    fighter: {
      label: "Enforcer",
      blurb: "Hired gun and close-quarters veteran.",
    },
    monk: {
      label: "Ash Monk",
      blurb: "Disciplined wanderer who fights with body alone.",
    },
    paladin: {
      label: "Warden",
      blurb: "Sworn protector of a settlement, bound by an oath.",
    },
    ranger: {
      label: "Tracker",
      blurb: "Hunter of the wastes who reads every trail.",
    },
    rogue: { label: "Scavver", blurb: "Lockpick, sneak and salvage expert." },
    sorcerer: {
      label: "Mutant",
      blurb: "Raw, uncontrolled power born in the fallout.",
    },
    warlock: {
      label: "Signal-bound",
      blurb: "Gifted by a voice from a broadcast that shouldn't exist.",
    },
    wizard: {
      label: "Archivist",
      blurb:
        "Scholar of old-world science, who unlocks it from salvaged manuals.",
    },
  },
  backgrounds: {
    acolyte: { label: "Cultist", blurb: "You grew up in a doomsday faith." },
    criminal: {
      label: "Raider",
      blurb: "You took what you needed from others.",
    },
    sage: { label: "Lore-keeper", blurb: "You kept the old books safe." },
    soldier: {
      label: "Militia",
      blurb: "You held the wall for your settlement.",
    },
  },
  skills: { arcana: "Old Tech", religion: "Cults & Faiths" },
  creatureTypes: {
    Aberration: "Anomaly",
    Construct: "Machine",
    Monstrosity: "Mutant",
    Undead: "Rotter",
    Fey: "Wild Thing",
    Fiend: "Horror",
    Celestial: "Herald",
  },
  stats: { spirit: "Omen" },
  playbooks: {
    vanguard: {
      label: "The Bulwark",
      blurb:
        "First through the breach, last to fall. You keep the people behind you breathing.",
    },
    shadow: {
      label: "The Ghost",
      blurb: "Unseen in the ruins. Locks, lies and quiet knives.",
    },
    sage: {
      label: "The Rememberer",
      blurb:
        "You know how the old world worked, and how to make it work again.",
    },
    mystic: {
      label: "The Touched",
      blurb:
        "Something in the fallout changed you. Now it answers when you call.",
    },
    envoy: {
      label: "The Trader",
      blurb: "Every settlement needs something. You know who has it.",
    },
    wanderer: {
      label: "The Roamer",
      blurb:
        "The wastes are your home. You find the way and what lives along it.",
    },
  },
  details: {
    character: [
      {
        id: "settlement",
        label: "Settlement",
        placeholder: "The bunker, a walled market town, the open road…",
      },
      {
        id: "scars",
        label: "Scars and mutations",
        placeholder: "A rad-burn, a third eye, a missing hand…",
      },
      {
        id: "scrap",
        label: "Prized scrap",
        placeholder: "The one salvaged thing you'd never trade.",
      },
    ],
    npc: [
      {
        id: "faction",
        label: "Crew or faction",
        placeholder: "A raider gang, a settlement council, loners…",
      },
      {
        id: "found",
        label: "Where to find them",
        placeholder: "The water market, a broken overpass…",
      },
    ],
    creature: [
      {
        id: "habitat",
        label: "Habitat",
        placeholder: "Irradiated marsh, collapsed subway, glass desert…",
      },
      {
        id: "origin",
        label: "Origin",
        placeholder: "Mutated from…, escaped from a lab, always here…",
      },
    ],
  },
  names: {
    given: [
      "Ash",
      "Rook",
      "Dusty",
      "Jinx",
      "Kestrel",
      "Patch",
      "Rust",
      "Sable",
      "Tally",
      "Vex",
      "Wren",
      "Zed",
      "Cinder",
      "Moss",
    ],
    family: [
      "Two-Shot",
      "Ninefingers",
      "of the Saltflats",
      "Rattlecan",
      "Dustwalker",
      "the Scav",
      "Halfmask",
      "Gearbones",
      "of Bunker 12",
      "Longwalk",
    ],
    creatureFirst: [
      "Rad",
      "Glass",
      "Scrap",
      "Rust",
      "Ash",
      "Ghoul",
      "Static",
      "Sludge",
    ],
    creatureSecond: [
      "crawler",
      "hound",
      "stalker",
      "swarm",
      "maw",
      "lurker",
      "brute",
      "screamer",
    ],
  },
}

const MODERN_DAY: WorldFlavor = {
  terms: { species: "Bloodline", class: "Calling", background: "Background" },
  species: {
    dragonborn: {
      label: "Wyrmblood",
      blurb: "A hidden lineage with draconic blood and a breath to match.",
    },
    dwarf: {
      label: "Stoutfolk",
      blurb: "Short, sturdy and stubborn, with family roots deep underground.",
    },
    elf: {
      label: "Fae-blooded",
      blurb: "Not entirely human: long-lived, keen-eyed, a little uncanny.",
    },
    gnome: {
      label: "Tinker",
      blurb: "Small, clever and always taking something apart.",
    },
    goliath: {
      label: "Giant-kin",
      blurb: "Unusually huge, with old giant blood in the family.",
    },
    halfling: {
      label: "Smallfolk",
      blurb: "Small, quick, and lucky in ways that don't add up.",
    },
    human: {
      label: "Human",
      blurb: "Ordinary people in an extraordinary world.",
    },
    orc: {
      label: "Ironblood",
      blurb: "Big, tough, and very hard to put down.",
    },
    tiefling: {
      label: "Cambion",
      blurb: "Something infernal in the family tree.",
    },
  },
  classes: {
    barbarian: {
      label: "Brawler",
      blurb: "A street fighter who runs on adrenaline and rage.",
    },
    bard: {
      label: "Performer",
      blurb: "Musician, actor or influencer whose art has real power.",
    },
    cleric: {
      label: "Faith Healer",
      blurb: "A believer whose prayers actually work.",
    },
    druid: {
      label: "Green Witch",
      blurb: "Keeper of the wild places left in the city, and a shapeshifter.",
    },
    fighter: {
      label: "Operator",
      blurb: "Ex-military or private security, trained with every weapon.",
    },
    monk: {
      label: "Martial Artist",
      blurb: "A disciplined fighter whose focus borders on the supernatural.",
    },
    paladin: {
      label: "Crusader",
      blurb: "Sworn to a cause and empowered by it.",
    },
    ranger: {
      label: "Hunter",
      blurb: "A tracker of things that hide in plain sight.",
    },
    rogue: {
      label: "Thief",
      blurb: "A burglar, con artist or hacker, always in the right place.",
    },
    sorcerer: { label: "Natural", blurb: "Born with power nobody taught you." },
    warlock: {
      label: "Occultist",
      blurb: "You made a deal with something. It's paying out.",
    },
    wizard: {
      label: "Hermeticist",
      blurb: "A scholar of the occult who studied magic like a science.",
    },
  },
  backgrounds: {
    acolyte: {
      label: "Clergy",
      blurb: "You served a church, temple or mosque.",
    },
    criminal: { label: "Ex-con", blurb: "You've done time, or should have." },
    sage: {
      label: "Academic",
      blurb: "You spent years in libraries and labs.",
    },
    soldier: { label: "Veteran", blurb: "You served in the armed forces." },
  },
  skills: { arcana: "Occult", religion: "Theology" },
  creatureTypes: {
    Aberration: "Anomaly",
    Construct: "Construct",
    Monstrosity: "Cryptid",
    Fiend: "Demon",
    Celestial: "Angel",
  },
  stats: {},
  playbooks: {
    vanguard: {
      label: "The Bodyguard",
      blurb: "You stand between your people and whatever's coming.",
    },
    shadow: { label: "The Burglar", blurb: "In, out, and nobody saw a thing." },
    sage: {
      label: "The Professor",
      blurb: "You've read about this. You know what it is.",
    },
    mystic: {
      label: "The Medium",
      blurb: "Spirits, signs, the other side: something answers you.",
    },
    envoy: {
      label: "The Fixer",
      blurb: "You know a guy. You always know a guy.",
    },
    wanderer: {
      label: "The Drifter",
      blurb: "Highways, back roads and wild places. You find the way.",
    },
  },
  details: {
    character: [
      {
        id: "occupation",
        label: "Day job",
        placeholder: "Paramedic, barista, grad student, unemployed…",
      },
      {
        id: "city",
        label: "City or neighborhood",
        placeholder: "Where you live and who you know there.",
      },
      {
        id: "secret",
        label: "Secret",
        placeholder: "What the people in your normal life don't know.",
      },
    ],
    npc: [
      {
        id: "occupation",
        label: "Occupation",
        placeholder: "Detective, landlord, bartender…",
      },
      {
        id: "found",
        label: "Where to find them",
        placeholder: "The precinct, a late-night diner…",
      },
    ],
    creature: [
      {
        id: "habitat",
        label: "Haunt",
        placeholder: "Abandoned mall, storm drains, the woods outside town…",
      },
      {
        id: "origin",
        label: "Legend",
        placeholder: "What the locals say about it.",
      },
    ],
  },
  names: {
    given: [
      "Alex",
      "Dana",
      "Jordan",
      "Marcus",
      "Nadia",
      "Priya",
      "Rosa",
      "Sam",
      "Theo",
      "Yusuf",
      "Mei",
      "Darius",
      "Elena",
      "Kofi",
    ],
    family: [
      "Alvarez",
      "Brennan",
      "Chen",
      "Delacroix",
      "Okafor",
      "Novak",
      "Patel",
      "Reyes",
      "Sato",
      "Walsh",
      "Lindqvist",
      "Haddad",
    ],
    creatureFirst: [
      "Night",
      "Hollow",
      "Pale",
      "Drain",
      "Static",
      "Black",
      "Red",
      "Glass",
    ],
    creatureSecond: [
      "walker",
      "thing",
      "watcher",
      "hound",
      "man",
      "crawler",
      "shade",
      "beast",
    ],
  },
}

const FUTURE_CIV: WorldFlavor = {
  terms: {
    species: "Gene-line",
    class: "Specialization",
    background: "Service record",
  },
  species: {
    dragonborn: {
      label: "Draconid",
      blurb: "A reptilian species with a plasma-venting breath organ.",
    },
    dwarf: {
      label: "Heavyworlder",
      blurb: "Raised in crushing gravity: dense, tough and hard to poison.",
    },
    elf: {
      label: "Ascendant",
      blurb: "A gene-refined line: long-lived, keen-sensed, never sleeps.",
    },
    gnome: {
      label: "Sprocket",
      blurb: "Small, engineered folk, quick-witted and wired for tech.",
    },
    goliath: {
      label: "Titan",
      blurb: "Bioengineered for heavy labor and heavier gravity.",
    },
    halfling: {
      label: "Spacer",
      blurb: "Small, nimble ship-born folk with uncanny luck.",
    },
    human: {
      label: "Baseline",
      blurb: "Unmodified humans, still the most common people out there.",
    },
    orc: { label: "Warform", blurb: "Bred for war and very hard to put down." },
    tiefling: {
      label: "Splice",
      blurb: "Gene-spliced with something that isn't quite natural.",
    },
  },
  classes: {
    barbarian: {
      label: "Berserker",
      blurb: "Combat stims and pure aggression.",
    },
    bard: {
      label: "Broadcaster",
      blurb: "A voice on every feed, inspiring allies and scrambling enemies.",
    },
    cleric: {
      label: "Chaplain",
      blurb: "A field priest whose nanite blessings mend and burn.",
    },
    druid: {
      label: "Biomancer",
      blurb: "Gene-crafter who reshapes living things, including yourself.",
    },
    fighter: {
      label: "Trooper",
      blurb: "A trained soldier, expert with every weapon and suit of armor.",
    },
    monk: {
      label: "Kinetic Adept",
      blurb: "Augmented reflexes and martial discipline.",
    },
    paladin: {
      label: "Templar",
      blurb: "Sworn knight of an order, powered by conviction.",
    },
    ranger: {
      label: "Scout",
      blurb: "Frontier recon specialist, at home on any world.",
    },
    rogue: { label: "Infiltrator", blurb: "Slicer, thief and saboteur." },
    sorcerer: {
      label: "Psion",
      blurb: "Raw psychic power you were born with.",
    },
    warlock: {
      label: "Proxy",
      blurb: "Empowered by a pact with a vast intelligence.",
    },
    wizard: {
      label: "Technomancer",
      blurb: "Code and theory turned into practically magic effects.",
    },
  },
  backgrounds: {
    acolyte: {
      label: "Initiate",
      blurb: "You were raised in a starfaring order.",
    },
    criminal: { label: "Smuggler", blurb: "You ran cargo past the patrols." },
    sage: {
      label: "Researcher",
      blurb: "You worked in a lab, archive or think tank.",
    },
    soldier: { label: "Marine", blurb: "You served on the front lines." },
  },
  skills: {
    arcana: "Technology",
    religion: "Doctrine",
    "animal-handling": "Xenobiology",
  },
  creatureTypes: {
    Aberration: "Xeno",
    Construct: "Machine",
    Monstrosity: "Bioform",
    Undead: "Reanimated",
    Fey: "Anomaly",
    Fiend: "Void Entity",
    Celestial: "Ascended",
    Elemental: "Energy Being",
    Dragon: "Apex Predator",
  },
  stats: { spirit: "Psi" },
  playbooks: {
    vanguard: {
      label: "The Shieldbearer",
      blurb: "You hold the line so the crew gets home.",
    },
    shadow: {
      label: "The Phantom",
      blurb: "Cameras, locks and firewalls don't see you coming.",
    },
    sage: {
      label: "The Analyst",
      blurb: "Data is your weapon. You saw this coming.",
    },
    mystic: {
      label: "The Psion",
      blurb: "Your mind reaches places machines can't.",
    },
    envoy: {
      label: "The Diplomat",
      blurb: "Treaties, trade deals and backroom bargains.",
    },
    wanderer: {
      label: "The Scout",
      blurb: "Uncharted worlds are your home. You find the way.",
    },
  },
  details: {
    character: [
      {
        id: "homeworld",
        label: "Homeworld or station",
        placeholder: "A core world, a mining colony, a generation ship…",
      },
      {
        id: "augments",
        label: "Augmentations",
        placeholder: "Cybernetic eye, neural jack, none at all…",
      },
      {
        id: "allegiance",
        label: "Allegiance",
        placeholder: "A megacorp, the fleet, a rebel cell…",
      },
    ],
    npc: [
      {
        id: "allegiance",
        label: "Allegiance",
        placeholder: "A corporation, a navy, a syndicate…",
      },
      {
        id: "found",
        label: "Where to find them",
        placeholder: "Docking ring C, the orbital market…",
      },
    ],
    creature: [
      {
        id: "habitat",
        label: "Habitat",
        placeholder: "Derelict ship, jungle moon, ice world…",
      },
      {
        id: "origin",
        label: "Origin",
        placeholder: "Native life, escaped experiment, rogue AI…",
      },
    ],
  },
  names: {
    given: [
      "Ayo",
      "Cass",
      "Dex",
      "Juno",
      "Kai",
      "Lyra",
      "Nyx",
      "Orin",
      "Riv",
      "Vega",
      "Sol",
      "Tamsin",
      "Ixa",
      "Bren",
    ],
    family: [
      "Halden-7",
      "Okonkwo",
      "Rask",
      "Sorensen",
      "Tal",
      "Vance",
      "Ixari",
      "Mercer",
      "Kade",
      "Volkov",
      "Ashgrove",
      "Nakamura",
    ],
    creatureFirst: [
      "Void",
      "Hive",
      "Chrome",
      "Xeno",
      "Plasma",
      "Null",
      "Shard",
      "Grav",
    ],
    creatureSecond: [
      "stalker",
      "drone",
      "crawler",
      "leech",
      "maw",
      "swarm",
      "wraith",
      "hunter",
    ],
  },
}

const TYPE_2_CIV: WorldFlavor = {
  terms: { species: "Form", class: "Discipline", background: "Origin" },
  species: {
    dragonborn: {
      label: "Stellar Drake",
      blurb: "Plasma-breathing beings forged near the star.",
    },
    dwarf: {
      label: "Coreborn",
      blurb: "From the dense mining shells around the star; unbreakable.",
    },
    elf: {
      label: "Eternal",
      blurb: "Near-immortal minds that perceive across long timescales.",
    },
    gnome: {
      label: "Mote",
      blurb: "Small, brilliant engineers of the megastructure.",
    },
    goliath: {
      label: "Colossus",
      blurb: "Massive frames built for the megastructure's scale.",
    },
    halfling: {
      label: "Drifter",
      blurb: "Small nomads of the habitat rings, improbably lucky.",
    },
    human: {
      label: "Legacy Human",
      blurb: "Descendants of the original species, adaptable as ever.",
    },
    orc: {
      label: "Forgeborn",
      blurb: "Shaped in the star-forges to endure anything.",
    },
    tiefling: {
      label: "Voidtouched",
      blurb: "Changed by exposure to the dark between stars.",
    },
  },
  classes: {
    barbarian: { label: "Starfury", blurb: "Solar-charged rage made flesh." },
    bard: {
      label: "Harmonist",
      blurb: "You shape minds through resonance and song.",
    },
    cleric: {
      label: "Sun-Priest",
      blurb: "Channels the star's will to heal and burn.",
    },
    druid: {
      label: "Gaian",
      blurb: "Steward of the sphere's living worlds; takes any shape.",
    },
    fighter: {
      label: "Legionnaire",
      blurb: "Elite soldier of the stellar legions.",
    },
    monk: {
      label: "Void Monk",
      blurb: "Perfect control of body in zero-g and hard vacuum.",
    },
    paladin: {
      label: "Solar Knight",
      blurb: "Oath-sworn guardian of the star.",
    },
    ranger: {
      label: "Outrider",
      blurb: "Patrols the outer shells and the dark beyond.",
    },
    rogue: {
      label: "Shade",
      blurb: "Moves unseen through a megastructure of a billion eyes.",
    },
    sorcerer: {
      label: "Flarecaller",
      blurb: "Raw stellar energy pours through you.",
    },
    warlock: {
      label: "Deepbound",
      blurb: "Bargained with an intelligence from beyond the light.",
    },
    wizard: {
      label: "Savant",
      blurb: "Master of physics so advanced it rewrites reality.",
    },
  },
  backgrounds: {
    acolyte: {
      label: "Sun-Acolyte",
      blurb: "You served in the star's temple-observatories.",
    },
    criminal: { label: "Ring Pirate", blurb: "You raided the habitat rings." },
    sage: {
      label: "Archivist",
      blurb: "You tended the memory of a civilization.",
    },
    soldier: {
      label: "Legion Recruit",
      blurb: "You were raised to defend the sphere.",
    },
  },
  skills: {
    arcana: "Stellar Science",
    religion: "Doctrine",
    nature: "Ecology",
    "animal-handling": "Creature Handling",
  },
  creatureTypes: {
    Aberration: "Outsider",
    Construct: "Machine",
    Monstrosity: "Bioform",
    Undead: "Echo",
    Fey: "Anomaly",
    Fiend: "Void Entity",
    Celestial: "Ascended",
    Elemental: "Plasma Being",
    Giant: "Titan",
    Dragon: "Star Wyrm",
  },
  stats: { spirit: "Resonance" },
  playbooks: {
    vanguard: {
      label: "The Aegis",
      blurb: "A living shield for everyone behind you.",
    },
    shadow: {
      label: "The Umbra",
      blurb: "In a sphere lit by a star, you are the shadow.",
    },
    sage: {
      label: "The Archivist",
      blurb: "You hold millennia of memory, and you know what it means.",
    },
    mystic: {
      label: "The Starseer",
      blurb: "The star speaks to you, and you to it.",
    },
    envoy: {
      label: "The Emissary",
      blurb: "Between a trillion voices, you find agreement.",
    },
    wanderer: {
      label: "The Voyager",
      blurb: "From the inner shells to the outer dark, you know the way.",
    },
  },
  details: {
    character: [
      {
        id: "habitat",
        label: "Origin habitat",
        placeholder: "The Third Ring, a shell-city, a comet outpost…",
      },
      {
        id: "form",
        label: "Form and augments",
        placeholder: "Born flesh, uploaded, rebuilt in light…",
      },
      {
        id: "allegiance",
        label: "Allegiance",
        placeholder: "The Solar Throne, a ring council, the outer clans…",
      },
    ],
    npc: [
      {
        id: "allegiance",
        label: "Allegiance",
        placeholder: "A ring council, a star-temple, the outer clans…",
      },
      {
        id: "found",
        label: "Where to find them",
        placeholder: "The Meridian concourse, a shell-city spire…",
      },
    ],
    creature: [
      {
        id: "habitat",
        label: "Habitat",
        placeholder: "Corona drift, the hollow shells, a dead ring…",
      },
      {
        id: "origin",
        label: "Origin",
        placeholder: "Born in the star, leaked from the void, engineered…",
      },
    ],
  },
  names: {
    given: [
      "Aeron",
      "Calyx",
      "Helion",
      "Isar",
      "Lumen",
      "Meridian",
      "Nadir",
      "Seren",
      "Thale",
      "Vesper",
      "Aurel",
      "Corra",
      "Solenne",
      "Zenith",
    ],
    family: [
      "of the Third Ring",
      "Dawnward",
      "Sol-Kadeh",
      "Brightshell",
      "Coronis",
      "of Shell Nine",
      "Lightborne",
      "Ecliptic",
      "Vael-Aster",
      "Farside",
    ],
    creatureFirst: [
      "Corona",
      "Void",
      "Flare",
      "Shell",
      "Lattice",
      "Umbral",
      "Photon",
      "Drift",
    ],
    creatureSecond: [
      "wyrm",
      "leviathan",
      "swarm",
      "wraith",
      "eater",
      "drifter",
      "maw",
      "echo",
    ],
  },
}

const FLAVORS: Record<WorldId, WorldFlavor> = {
  medieval: MEDIEVAL,
  "post-apocalyptic": POST_APOCALYPTIC,
  "modern-day": MODERN_DAY,
  "future-civ": FUTURE_CIV,
  "type-2-civ": TYPE_2_CIV,
}

/**
 * Names for everything in a world. Falls back to the base (medieval/SRD)
 * name for anything the world doesn't rename, and for entities made
 * before world types existed (world undefined).
 */
export function worldNames(world: string | undefined) {
  const flavor = isWorldId(world) ? FLAVORS[world] : MEDIEVAL
  return {
    terms: flavor.terms,
    species(id: string): Named {
      const base = SPECIES.find((s) => s.id === id)
      return flavor.species[id] ?? { label: base?.label ?? id, blurb: "" }
    },
    class(id: string): Named {
      const base = CLASSES.find((c) => c.id === id)
      return (
        flavor.classes[id] ?? {
          label: base?.label ?? id,
          blurb: base?.description ?? "",
        }
      )
    },
    background(id: string): Named {
      const base = BACKGROUNDS.find((b) => b.id === id)
      return (
        flavor.backgrounds[id] ?? {
          label: base?.label ?? id,
          blurb: base?.description ?? "",
        }
      )
    },
    skill(id: string) {
      return (
        flavor.skills[id as SkillId] ??
        SKILLS.find((s) => s.id === id)?.label ??
        id
      )
    },
    creatureType(type: string) {
      return flavor.creatureTypes[type] ?? type
    },
    stat(id: string) {
      return (
        flavor.stats[id as StatId] ??
        STATS.find((s) => s.id === id)?.label ??
        id
      )
    },
    playbook(id: string): Named {
      const base = PLAYBOOKS.find((p) => p.id === id)
      return (
        flavor.playbooks[id] ?? {
          label: base?.label ?? id,
          blurb: base?.description ?? "",
        }
      )
    },
    details(kind: EntityKind) {
      return flavor.details[kind]
    },
    /** Rewrites "+Spirit" etc. in move text to this world's stat names. */
    moveText(text: string) {
      return text.replace(
        /\+(Might|Finesse|Wits|Heart|Spirit)\b/g,
        (_, label: string) =>
          `+${this.stat(STATS.find((s) => s.label === label)?.id ?? label)}`
      )
    },
  }
}

export type WorldNames = ReturnType<typeof worldNames>

/**
 * World type is a soft fit: the rule system decides what can be used in a
 * dungeon, but entities from the dungeon's own world are listed first and
 * others are labeled with their world.
 */
export function byWorldFit<T extends { name: string; world?: string }>(
  items: T[],
  world: string | undefined
) {
  return [...items]
    .sort((a, b) => Number(b.world === world) - Number(a.world === world))
    .map((item) => ({
      item,
      label:
        !world || !item.world || item.world === world
          ? item.name
          : `${item.name} (${worldLabel(item.world)})`,
    }))
}

function pick<T>(list: T[]) {
  return list[Math.floor(Math.random() * list.length)]
}

/** A random era-appropriate name for this world. */
export function suggestName(world: string | undefined, kind: EntityKind) {
  const { names } = isWorldId(world) ? FLAVORS[world] : MEDIEVAL
  if (kind === "creature") {
    const second = pick(names.creatureSecond)
    return `${pick(names.creatureFirst)}${second}`
  }
  return `${pick(names.given)} ${pick(names.family)}`
}
