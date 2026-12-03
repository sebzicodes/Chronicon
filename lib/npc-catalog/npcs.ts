// 25 built-in NPCs: the people a game actually needs (hosts, traders,
// guards, villains…). Each is set up for both rule systems and loads with a
// world-appropriate name and role. Stat blocks use SRD sizes, creature types
// and CRs; all names and text are original (documentation/game-systems.md,
// legal section). Attacks are worded generically ("Weapon") so they fit
// swords and pistols alike.

import type { CatalogEntityDef } from "./types"

export const CATALOG_NPCS: CatalogEntityDef[] = [
  {
    id: "innkeeper",
    names: [
      "Wenna Barlow",
      "Mags 'Tapwater' Ruiz",
      "Dolores Kim",
      "Ines Okafor",
      "Host Seraphine",
    ],
    roles: [
      "Innkeeper",
      "Waterhole owner",
      "Diner owner",
      "Station cantina owner",
      "Habitat host",
    ],
    description:
      "Hears every rumor that passes through and sells the good ones. Knows who's new in town before they've sat down.",
    strict: {
      size: "Medium",
      creatureType: "Humanoid",
      alignment: "Neutral Good",
      armorClass: 10,
      hitPoints: 9,
      speed: "30 ft.",
      abilities: [11, 10, 12, 11, 14, 15],
      challenge: "0",
      traits:
        "Heard It Here First. Once per day, shares a rumor about the area (the DM decides whether it's true).",
      actions:
        "Improvised Weapon. Melee attack: +2 to hit, 1d4 bludgeoning damage.",
    },
    creative: {
      drive: "Keep the place running and everyone paying.",
      harm: 3,
      armor: 0,
      damage: 1,
      tags: ["Social"],
      moves:
        "Share a rumor, for a price\nCall in the regulars\nRefuse service, loudly",
    },
  },
  {
    id: "merchant",
    names: [
      "Odo Pennywhistle",
      "Brass Delaney",
      "Raj Malhotra",
      "Tovah Lin",
      "Exchange-Mind Quill",
    ],
    roles: [
      "Traveling merchant",
      "Caravan trader",
      "Pawnshop owner",
      "Freight broker",
      "Matter exchange keeper",
    ],
    description:
      "Has a little of everything and a story about where each piece came from. Always ready to haggle, never ready to lose.",
    strict: {
      size: "Medium",
      creatureType: "Humanoid",
      alignment: "Neutral",
      armorClass: 11,
      hitPoints: 11,
      speed: "30 ft.",
      abilities: [10, 12, 11, 13, 12, 14],
      challenge: "0",
      traits: "Appraiser. Knows the fair price of any common item at a glance.",
      actions: "Weapon. Melee attack: +3 to hit, 1d4 + 1 piercing damage.",
    },
    creative: {
      drive: "Turn a profit on every deal.",
      harm: 3,
      armor: 0,
      damage: 1,
      tags: ["Social", "Cunning"],
      moves:
        "Offer exactly what they need, at a cost\nKnow where the rare stuff is\nSell them out to a better customer",
    },
  },
  {
    id: "guard",
    names: [
      "Corporal Hobb",
      "Wall-Watcher Dace",
      "Officer Pruitt",
      "Sentinel Arak",
      "Warden-Unit Lyse",
    ],
    roles: [
      "Town guard",
      "Wall watcher",
      "Patrol officer",
      "Station security",
      "Habitat warden",
    ],
    description:
      "Tired, underpaid and following orders. Can be bribed, distracted or won over, but not for long.",
    strict: {
      size: "Medium",
      creatureType: "Humanoid",
      alignment: "Lawful Neutral",
      armorClass: 16,
      hitPoints: 11,
      speed: "30 ft.",
      abilities: [13, 12, 12, 10, 11, 10],
      challenge: "1/8",
      traits: "Alarm. Can call for help as a bonus action.",
      actions:
        "Weapon. Melee attack: +3 to hit, 1d6 + 1 piercing damage.\nRanged Weapon. Ranged attack: +3 to hit, range 80/320 ft., 1d6 + 1 piercing damage.",
    },
    creative: {
      drive: "Get through the shift without trouble.",
      harm: 4,
      armor: 1,
      damage: 2,
      tags: ["Armored"],
      moves: "Demand papers\nCall for backup\nLook the other way, for a price",
    },
  },
  {
    id: "guard-captain",
    names: [
      "Captain Ysolde Vance",
      "Boss Hargrave",
      "Lieutenant Grace Moreno",
      "Commander Teo Vasquez",
      "Prime Warden Calder",
    ],
    roles: [
      "Captain of the watch",
      "Settlement enforcer",
      "Police lieutenant",
      "Security commander",
      "Prime warden",
    ],
    description:
      "Runs the guards with a hard hand and a long memory. Honest, mostly, and hates being made a fool of.",
    strict: {
      size: "Medium",
      creatureType: "Humanoid",
      alignment: "Lawful Neutral",
      armorClass: 18,
      hitPoints: 52,
      speed: "30 ft.",
      abilities: [16, 11, 14, 11, 13, 15],
      challenge: "3",
      traits:
        "Leadership (recharges after a short rest). For 1 minute, allies within 30 ft. add 1d4 to attack rolls and saves.",
      actions:
        "Multiattack. Two Weapon attacks.\nWeapon. Melee attack: +5 to hit, 1d8 + 3 slashing damage.",
    },
    creative: {
      drive: "Keep order, whatever it takes.",
      harm: 7,
      armor: 2,
      damage: 3,
      tags: ["Leader", "Armored"],
      moves:
        "Lock down the district\nPut a price on someone's head\nOffer a deal: work for me, or else",
    },
  },
  {
    id: "healer",
    names: [
      "Sister Amalia",
      "Doc Patches",
      "Dr. Nadia Petrov",
      "Medic Juno Reyes",
      "Mender Aurelis",
    ],
    roles: [
      "Temple healer",
      "Camp medic",
      "ER doctor",
      "Ship's medic",
      "Life-weaver",
    ],
    description:
      "Patches up anyone who comes through the door and asks no questions. Owed a favor by half the town.",
    strict: {
      size: "Medium",
      creatureType: "Humanoid",
      alignment: "Neutral Good",
      armorClass: 11,
      hitPoints: 13,
      speed: "30 ft.",
      abilities: [10, 12, 12, 13, 16, 13],
      challenge: "1/4",
      traits:
        "Field Medicine. Can stabilize a dying creature as a bonus action.",
      actions:
        "Weapon. Melee attack: +2 to hit, 1d4 bludgeoning damage.\nHeal (3/day). One creature within reach regains 2d8 + 3 hit points.",
    },
    creative: {
      drive: "Save who can be saved.",
      harm: 3,
      armor: 0,
      damage: 1,
      tags: ["Social"],
      moves:
        "Heal someone, and ask for something in return\nRefuse to help the cruel\nKnow who's been hurt, and how",
    },
  },
  {
    id: "scholar",
    names: [
      "Master Aldous Fenn",
      "Bookkeeper Lu",
      "Professor Elaine Hart",
      "Archivist Sol Mbeki",
      "Archive-Echo Thessaly",
    ],
    roles: [
      "Archivist",
      "Keeper of old books",
      "University professor",
      "Data archivist",
      "Living archive",
    ],
    description:
      "Knows more than anyone wants to hear, and exactly the thing the party needs if they can find the right question.",
    strict: {
      size: "Medium",
      creatureType: "Humanoid",
      alignment: "Lawful Good",
      armorClass: 10,
      hitPoints: 9,
      speed: "30 ft.",
      abilities: [8, 10, 10, 17, 14, 11],
      challenge: "0",
      traits:
        "Well Read. Has advantage on checks to recall history, lore or old technology.",
      actions: "Weapon. Melee attack: +2 to hit, 1d4 bludgeoning damage.",
    },
    creative: {
      drive: "Uncover a truth no one else understands.",
      harm: 3,
      armor: 0,
      damage: 1,
      tags: ["Cunning"],
      moves:
        "Explain what it really means\nAsk for help with a dangerous errand\nGet curious about the wrong thing",
    },
  },
  {
    id: "smith",
    names: [
      "Gorrin Ironhand",
      "Sparks Mulvaney",
      "Tony Castellano",
      "Fabricator Ada Voss",
      "Shaper Brann",
    ],
    roles: [
      "Blacksmith",
      "Scrap mechanic",
      "Auto mechanic",
      "Fabrication tech",
      "Matter shaper",
    ],
    description:
      "Builds, repairs and improves anything brought to the workshop. Proud of the work and blunt about bad gear.",
    strict: {
      size: "Medium",
      creatureType: "Humanoid",
      alignment: "Lawful Neutral",
      armorClass: 12,
      hitPoints: 22,
      speed: "30 ft.",
      abilities: [16, 10, 14, 12, 11, 9],
      challenge: "1/4",
      traits:
        "Master Craftsman. Can repair a broken weapon or armor in an hour.",
      actions: "Hammer. Melee attack: +5 to hit, 1d8 + 3 bludgeoning damage.",
    },
    creative: {
      drive: "Make things that last.",
      harm: 5,
      armor: 1,
      damage: 2,
      tags: ["Brute"],
      moves:
        "Fix it, but it'll take time\nMake something special, for a rare part\nRefuse to arm a fool",
    },
  },
  {
    id: "pickpocket",
    names: [
      "Little Wick",
      "Scrounger Pip",
      "Jojo Alvarez",
      "Skim Nakamura",
      "Ghost-Thread Nix",
    ],
    roles: [
      "Pickpocket",
      "Scrounger",
      "Street hustler",
      "Data skimmer",
      "Signal thief",
    ],
    description:
      "Quick hands, quicker excuses. Steals from anyone who looks distracted, and knows every alley and back door.",
    strict: {
      size: "Small",
      creatureType: "Humanoid",
      alignment: "Chaotic Neutral",
      armorClass: 13,
      hitPoints: 10,
      speed: "30 ft.",
      abilities: [8, 16, 11, 12, 13, 12],
      challenge: "1/8",
      traits:
        "Light Fingers. Has advantage on Sleight of Hand checks.\nSlippery. Can Disengage or Hide as a bonus action.",
      actions: "Weapon. Melee attack: +5 to hit, 1d4 + 3 piercing damage.",
    },
    creative: {
      drive: "Take what they can and vanish.",
      harm: 3,
      armor: 0,
      damage: 1,
      tags: ["Fast", "Cunning"],
      moves:
        "Steal something precious\nVanish into the crowd\nTrade a secret to save their skin",
    },
  },
  {
    id: "informant",
    names: [
      "Whispering Moll",
      "Radio Jack",
      "Danny Ortega",
      "Echo Varga",
      "Listener Ophi",
    ],
    roles: [
      "Spy",
      "Radio scavenger",
      "Informant",
      "Corporate spy",
      "Signal listener",
    ],
    description:
      "Collects secrets and sells them to whoever pays best. Friendly, forgettable and always listening.",
    strict: {
      size: "Medium",
      creatureType: "Humanoid",
      alignment: "Neutral",
      armorClass: 12,
      hitPoints: 27,
      speed: "30 ft.",
      abilities: [10, 15, 10, 12, 14, 16],
      challenge: "1",
      traits:
        "Cunning Action. Can Dash, Disengage or Hide as a bonus action.\nSneak Attack (1/turn). Deals an extra 2d6 damage when it has advantage.",
      actions:
        "Multiattack. Two Weapon attacks.\nWeapon. Melee attack: +4 to hit, 1d6 + 2 piercing damage.",
    },
    creative: {
      drive: "Know everything worth knowing.",
      harm: 4,
      armor: 0,
      damage: 2,
      tags: ["Cunning", "Social"],
      moves:
        "Know what the party is planning\nSell a secret to their enemy\nOffer a lead, with strings attached",
    },
  },
  {
    id: "patron",
    names: [
      "Lady Rosalind Ashcombe",
      "Baron Sterling",
      "Victoria Hale",
      "Director Cassian Rhee",
      "Councilor Iridane",
    ],
    roles: [
      "Noble",
      "Bunker baron",
      "CEO",
      "Corporate director",
      "Council member",
    ],
    description:
      "Wealthy, powerful and used to getting their way. Hires adventurers for jobs they can't be seen doing themselves.",
    strict: {
      size: "Medium",
      creatureType: "Humanoid",
      alignment: "Lawful Neutral",
      armorClass: 15,
      hitPoints: 9,
      speed: "30 ft.",
      abilities: [11, 12, 11, 13, 14, 16],
      challenge: "1/8",
      traits:
        "Influence. Can summon 1d4 guards within an hour while on home ground.",
      actions: "Weapon. Melee attack: +3 to hit, 1d8 + 1 piercing damage.",
    },
    creative: {
      drive: "Gain power without getting their hands dirty.",
      harm: 3,
      armor: 1,
      damage: 1,
      tags: ["Social", "Leader"],
      moves:
        "Offer a job that pays too well\nCall in a favor from someone powerful\nDisown the party when it goes wrong",
    },
  },
  {
    id: "zealot",
    names: [
      "Father Malcolm Grey",
      "Prophet Ashe",
      "Pastor Ray Dunn",
      "Voice Ilona Sarr",
      "Hierophant Vael",
    ],
    roles: [
      "Priest",
      "Ash prophet",
      "Megachurch pastor",
      "Movement leader",
      "Hierophant",
    ],
    description:
      "A true believer with a loyal flock. Warm to those who listen, merciless to those who stand in the way.",
    strict: {
      size: "Medium",
      creatureType: "Humanoid",
      alignment: "Lawful Neutral",
      armorClass: 13,
      hitPoints: 27,
      speed: "30 ft.",
      abilities: [10, 10, 12, 13, 16, 15],
      challenge: "2",
      traits:
        "Inspiring Sermon (1/day). Allies within 30 ft. that can hear it gain 10 temporary hit points.",
      actions:
        "Weapon. Melee attack: +2 to hit, 1d6 bludgeoning damage.\nSmite. Ranged attack: +5 to hit, range 60 ft., 2d8 radiant damage.",
    },
    creative: {
      drive: "Bring everyone into the faith.",
      harm: 5,
      armor: 0,
      damage: 2,
      tags: ["Social", "Leader", "Uncanny"],
      moves:
        "Turn a crowd against someone\nPerform a sign everyone sees\nDemand a sacrifice",
    },
  },
  {
    id: "bandit",
    names: ["Rook", "Scabber", "Tiny Malone", "Kade Ferro", "Rogue-Drone Vesh"],
    roles: [
      "Highway bandit",
      "Raider",
      "Gang member",
      "Pirate",
      "Rogue drone pilot",
    ],
    description:
      "Rough, hungry and part of a crew. Brave in a group, quick to run alone.",
    strict: {
      size: "Medium",
      creatureType: "Humanoid",
      alignment: "Chaotic Neutral",
      armorClass: 12,
      hitPoints: 11,
      speed: "30 ft.",
      abilities: [11, 12, 12, 10, 10, 10],
      challenge: "1/8",
      traits:
        "Pack Courage. Has advantage on attacks while two allies are within 10 ft.",
      actions:
        "Weapon. Melee attack: +3 to hit, 1d6 + 1 slashing damage.\nRanged Weapon. Ranged attack: +3 to hit, range 80/320 ft., 1d8 + 1 piercing damage.",
    },
    creative: {
      drive: "Take what they want from the weak.",
      harm: 4,
      armor: 1,
      damage: 2,
      tags: ["Swarm"],
      moves:
        "Block the road\nGrab something and run\nScatter when the leader falls",
    },
  },
  {
    id: "bandit-leader",
    names: [
      "Black Agnes",
      "Warlord Krait",
      "Marco 'The Knife' Bellini",
      "Captain Zara Quell",
      "Splinter-Lord Ixion",
    ],
    roles: [
      "Bandit captain",
      "Raider boss",
      "Gang leader",
      "Pirate captain",
      "Rogue fleet commander",
    ],
    description:
      "Rules the crew by fear and charm. Smart enough to bargain, vicious enough to make an example.",
    strict: {
      size: "Medium",
      creatureType: "Humanoid",
      alignment: "Chaotic Evil",
      armorClass: 15,
      hitPoints: 65,
      speed: "30 ft.",
      abilities: [15, 16, 14, 14, 11, 14],
      challenge: "2",
      traits:
        "Crew Boss. Allies within 30 ft. that can see it can't be frightened.",
      actions:
        "Multiattack. Two Weapon attacks.\nWeapon. Melee attack: +5 to hit, 1d8 + 3 slashing damage.\nParry (reaction). Adds 2 to its AC against one melee attack.",
    },
    creative: {
      drive: "Rule the roads and everything on them.",
      harm: 7,
      armor: 2,
      damage: 3,
      tags: ["Leader", "Cunning"],
      moves: "Send the crew in\nTake a hostage\nOffer to let them join",
    },
  },
  {
    id: "veteran",
    names: [
      "Sir Godric Hale",
      "Sergeant Cinder",
      "Mike Brennan",
      "Lt. Reza Kovac",
      "Warform Tal",
    ],
    roles: [
      "Sellsword",
      "Ex-soldier",
      "Private military contractor",
      "Mercenary",
      "Retired warform",
    ],
    description:
      "Has seen too many battles to be impressed by anything. Fights for pay, and fights very well.",
    strict: {
      size: "Medium",
      creatureType: "Humanoid",
      alignment: "Neutral",
      armorClass: 17,
      hitPoints: 58,
      speed: "30 ft.",
      abilities: [16, 13, 14, 10, 11, 10],
      challenge: "3",
      traits:
        "Battle-Hardened. Has advantage on saves against being frightened.",
      actions:
        "Multiattack. Two Weapon attacks.\nWeapon. Melee attack: +5 to hit, 1d8 + 3 slashing damage.\nRanged Weapon. Ranged attack: +3 to hit, range 100/400 ft., 1d10 + 1 piercing damage.",
    },
    creative: {
      drive: "Get paid and get home.",
      harm: 7,
      armor: 2,
      damage: 3,
      tags: ["Armored", "Brute"],
      moves:
        "Hold the line\nSwitch sides for better pay\nTeach someone a hard lesson",
    },
  },
  {
    id: "assassin",
    names: ["The Grey Lady", "Silent Ash", "Vincent Crane", "Null", "Erasure"],
    roles: [
      "Assassin",
      "Wasteland killer",
      "Hitman",
      "Black-ops agent",
      "Memory-eraser",
    ],
    description:
      "Never seen until it's too late. Takes the job, finishes the job, and leaves no one to tell about it.",
    strict: {
      size: "Medium",
      creatureType: "Humanoid",
      alignment: "Neutral Evil",
      armorClass: 15,
      hitPoints: 78,
      speed: "30 ft.",
      abilities: [11, 18, 14, 13, 11, 10],
      challenge: "8",
      traits:
        "Assassinate. Has advantage on attacks against a creature that hasn't acted yet; hits against surprised creatures are critical hits.\nSneak Attack (1/turn). Deals an extra 4d6 damage when it has advantage.",
      actions:
        "Multiattack. Two Weapon attacks.\nWeapon. Melee attack: +7 to hit, 1d6 + 4 piercing damage, plus 3d6 poison damage (DC 15 Constitution save for half).",
    },
    creative: {
      drive: "Finish the contract.",
      harm: 6,
      armor: 1,
      damage: 4,
      tags: ["Lurker", "Fast"],
      moves:
        "Strike from where no one was looking\nVanish before the alarm\nGo after the one they love",
    },
  },
  {
    id: "adept",
    names: [
      "Morwen the Grey",
      "Wirewitch Tess",
      "Sam 'Zero' Okonjo",
      "Technomancer Kira Hollis",
      "Savant Oriel-9",
    ],
    roles: ["Wizard", "Wirewitch", "Hacker", "Technomancer", "Savant"],
    description:
      "Bends the world's power to their will. Proud, curious and very dangerous when cornered.",
    strict: {
      size: "Medium",
      creatureType: "Humanoid",
      alignment: "Neutral",
      armorClass: 12,
      hitPoints: 40,
      speed: "30 ft.",
      abilities: [9, 14, 11, 17, 12, 11],
      challenge: "6",
      traits:
        "Spellcasting. Casts spells using Intelligence (save DC 14, +6 to hit), with 3 slots of up to 3rd level per long rest.",
      actions:
        "Arcane Bolt. Ranged attack: +6 to hit, range 120 ft., 2d10 force damage.\nBlast (uses a slot). 20-ft. sphere within 150 ft., DC 14 Dexterity save, 8d6 fire damage, half on a success.",
    },
    creative: {
      drive: "Master a power no one else can.",
      harm: 5,
      armor: 1,
      damage: 3,
      tags: ["Uncanny", "Ranged", "Cunning"],
      moves:
        "Unleash something no one can stop\nKnow a secret about the party\nOffer power, at a terrible price",
    },
  },
  {
    id: "scout",
    names: [
      "Rowan Thistlewood",
      "Dustwalker Keel",
      "Jess Harlan",
      "Pathfinder Iko Brandt",
      "Wayseer Lumen",
    ],
    roles: [
      "Ranger",
      "Wasteland guide",
      "Park ranger",
      "Survey scout",
      "Gate pathfinder",
    ],
    description:
      "Knows the land and its dangers better than anyone. Prefers the wild to people, and trusts slowly.",
    strict: {
      size: "Medium",
      creatureType: "Humanoid",
      alignment: "Neutral Good",
      armorClass: 13,
      hitPoints: 16,
      speed: "35 ft.",
      abilities: [11, 15, 12, 11, 14, 10],
      challenge: "1/2",
      traits:
        "Keen Senses. Has advantage on Perception checks that use sight or hearing.\nPathfinder. Its group can't become lost except by magic or tech.",
      actions:
        "Multiattack. Two Ranged Weapon attacks.\nRanged Weapon. Ranged attack: +4 to hit, range 150/600 ft., 1d8 + 2 piercing damage.",
    },
    creative: {
      drive: "Keep travelers alive out there.",
      harm: 4,
      armor: 1,
      damage: 2,
      tags: ["Ranged", "Fast"],
      moves:
        "Find a hidden way through\nSpot the danger before it strikes\nLeave the party behind if they won't listen",
    },
  },
  {
    id: "commoner",
    names: [
      "Tom Furrow",
      "Ma Kettle",
      "Linda Walsh",
      "Worker Ben-12",
      "Citizen Aya",
    ],
    roles: [
      "Farmer",
      "Settler",
      "Local resident",
      "Colony worker",
      "Habitat citizen",
    ],
    description:
      "An ordinary person caught up in extraordinary trouble. Knows the neighborhood and wants to keep their family safe.",
    strict: {
      size: "Medium",
      creatureType: "Humanoid",
      alignment: "Neutral Good",
      armorClass: 10,
      hitPoints: 4,
      speed: "30 ft.",
      abilities: [10, 10, 10, 10, 10, 10],
      challenge: "0",
      traits: "Local. Knows the area's people, paths and gossip.",
      actions:
        "Improvised Weapon. Melee attack: +2 to hit, 1d4 bludgeoning damage.",
    },
    creative: {
      drive: "Keep their family safe.",
      harm: 2,
      armor: 0,
      damage: 1,
      tags: ["Social"],
      moves:
        "Beg for help\nPoint the way, out of fear\nHide someone who needs it",
    },
  },
  {
    id: "urchin",
    names: ["Pip Sparrow", "Rat-Tail", "Kenny Cho", "Glitch", "Spark"],
    roles: [
      "Street urchin",
      "Scav kid",
      "Runaway",
      "Vent rat",
      "Unregistered child",
    ],
    description:
      "Small, fast and everywhere. Sees what grown-ups miss and trades it for food, coin or kindness.",
    strict: {
      size: "Small",
      creatureType: "Humanoid",
      alignment: "Chaotic Good",
      armorClass: 12,
      hitPoints: 5,
      speed: "30 ft.",
      abilities: [7, 15, 10, 10, 13, 12],
      challenge: "0",
      traits:
        "Unnoticed. Has advantage on Stealth checks in crowds.\nEyes Everywhere. Knows who's been through the area in the last day.",
      actions: "Weapon. Melee attack: +4 to hit, 1d4 + 2 piercing damage.",
    },
    creative: {
      drive: "Survive another day.",
      harm: 2,
      armor: 0,
      damage: 1,
      tags: ["Fast", "Lurker"],
      moves:
        "Tell them what they saw, for a meal\nRun off with something\nLead them somewhere no one goes",
    },
  },
  {
    id: "entertainer",
    names: [
      "Lark Silvertongue",
      "Jukebox Jenny",
      "Ava Sinclair",
      "Holo-Star Mireille",
      "Chorus-Singer Elo",
    ],
    roles: [
      "Bard",
      "Traveling singer",
      "Lounge singer",
      "Holo-star",
      "Chorus singer",
    ],
    description:
      "Charming, dramatic and welcome everywhere. Spreads stories fast, including the party's.",
    strict: {
      size: "Medium",
      creatureType: "Humanoid",
      alignment: "Chaotic Good",
      armorClass: 12,
      hitPoints: 22,
      speed: "30 ft.",
      abilities: [10, 14, 11, 12, 11, 17],
      challenge: "1/2",
      traits:
        "Inspiration (3/day). As a bonus action, one ally within 60 ft. adds 1d6 to its next roll.",
      actions:
        "Weapon. Melee attack: +4 to hit, 1d6 + 2 piercing damage.\nDistracting Song. One creature within 30 ft. makes a DC 13 Wisdom save or has disadvantage on its next attack.",
    },
    creative: {
      drive: "Be remembered.",
      harm: 3,
      armor: 0,
      damage: 1,
      tags: ["Social"],
      moves:
        "Spread a story about someone\nWin the crowd over\nGet invited where no one else can go",
    },
  },
  {
    id: "smuggler",
    names: [
      "Captain Nell Tarrow",
      "Rig-Runner Gage",
      "Frankie Doyle",
      "Captain Ilse Marrow",
      "Gate-Runner Sev",
    ],
    roles: [
      "River smuggler",
      "Convoy runner",
      "Smuggler",
      "Freighter captain",
      "Gate runner",
    ],
    description:
      "Moves anything, anywhere, quietly. Has a fast ride, a faster mouth and a debt to someone dangerous.",
    strict: {
      size: "Medium",
      creatureType: "Humanoid",
      alignment: "Chaotic Neutral",
      armorClass: 14,
      hitPoints: 33,
      speed: "30 ft.",
      abilities: [11, 16, 13, 12, 12, 14],
      challenge: "1",
      traits:
        "Hidden Compartments. Can hide a person-sized cargo where searches won't find it (DC 18 to find).",
      actions:
        "Multiattack. Two Weapon attacks.\nWeapon. Ranged attack: +5 to hit, range 60/240 ft., 1d8 + 3 piercing damage.",
    },
    creative: {
      drive: "Make the next run and stay ahead of the law.",
      harm: 5,
      armor: 1,
      damage: 2,
      tags: ["Fast", "Cunning"],
      moves:
        "Get them in or out, no questions\nDump the cargo, and the passengers\nKnow a back way past the blockade",
    },
  },
  {
    id: "fixer",
    names: [
      "Old Mother Crane",
      "The Junk King",
      "Eddie Moreau",
      "Fixer Yuki Sato",
      "Broker-Mind Pell",
    ],
    roles: [
      "Fence",
      "Scrap king",
      "Fixer",
      "Black-market fixer",
      "Favor broker",
    ],
    description:
      "Can get anything, find anyone and fix any problem, for a price. Everyone owes them something.",
    strict: {
      size: "Medium",
      creatureType: "Humanoid",
      alignment: "Neutral Evil",
      armorClass: 12,
      hitPoints: 27,
      speed: "30 ft.",
      abilities: [9, 14, 12, 16, 15, 16],
      challenge: "1",
      traits:
        "Connections. Can find any common item, and most uncommon ones, within a day.\nAlways Guarded. Never met without 1d4 + 1 bodyguards.",
      actions:
        "Weapon. Ranged attack: +4 to hit, range 30/120 ft., 1d6 + 2 piercing damage.",
    },
    creative: {
      drive: "Own every deal in the city.",
      harm: 4,
      armor: 1,
      damage: 1,
      tags: ["Cunning", "Social", "Leader"],
      moves:
        "Get them what they need, on credit\nCall in a debt at the worst time\nSell them out, quietly",
    },
  },
  {
    id: "bounty-hunter",
    names: [
      "Bram Coldwater",
      "Tracker Vex",
      "Ray Kowalski",
      "Hunter Shae Draven",
      "Seeker Kollos",
    ],
    roles: [
      "Bounty hunter",
      "Tracker",
      "Bail recovery agent",
      "Bounty hunter",
      "Seeker",
    ],
    description:
      "Patient, professional and relentless. Doesn't care who's right, only who's worth the reward.",
    strict: {
      size: "Medium",
      creatureType: "Humanoid",
      alignment: "Lawful Neutral",
      armorClass: 16,
      hitPoints: 67,
      speed: "30 ft.",
      abilities: [15, 16, 14, 12, 15, 10],
      challenge: "4",
      traits:
        "Relentless Tracker. Has advantage on checks to track a creature it has seen.\nNet Shot (recharge 5–6). Restrains a Large or smaller creature hit by its ranged attack (escape DC 14).",
      actions:
        "Multiattack. Two Weapon attacks.\nWeapon. Melee attack: +5 to hit, 1d8 + 3 slashing damage.\nRanged Weapon. Ranged attack: +5 to hit, range 100/400 ft., 1d10 + 3 piercing damage.",
    },
    creative: {
      drive: "Bring the target in, alive if it pays more.",
      harm: 7,
      armor: 2,
      damage: 3,
      tags: ["Ranged", "Cunning", "Armored"],
      moves:
        "Show up where they're hiding\nTrap them with a net, a cuff or a lock\nOffer to look the other way, for double",
    },
  },
  {
    id: "cultist",
    names: [
      "Brother Hollis",
      "Glow-Sister Rue",
      "Kyle Benton",
      "Adherent Mara-3",
      "Echo-Born Siv",
    ],
    roles: [
      "Cultist",
      "Glow cult zealot",
      "Cult member",
      "Movement adherent",
      "Echo-born",
    ],
    description:
      "Gave everything to the cause and wants others to do the same. Eerily calm until the order comes.",
    strict: {
      size: "Medium",
      creatureType: "Humanoid",
      alignment: "Neutral Evil",
      armorClass: 12,
      hitPoints: 9,
      speed: "30 ft.",
      abilities: [11, 12, 10, 10, 11, 10],
      challenge: "1/8",
      traits:
        "Devoted. Has advantage on saves against being charmed or frightened.",
      actions: "Weapon. Melee attack: +3 to hit, 1d6 + 1 slashing damage.",
    },
    creative: {
      drive: "Serve the cause, even unto death.",
      harm: 3,
      armor: 0,
      damage: 2,
      tags: ["Swarm", "Uncanny"],
      moves:
        "Chant until something answers\nThrow themselves in the way\nReport everything to the leader",
    },
  },
  {
    id: "tyrant",
    names: [
      "Lord Malric Thorne",
      "The Iron Saint",
      "Augustus Vale",
      "Overseer Kaelen Dray",
      "Ascendant Nihil",
    ],
    roles: [
      "Tyrant lord",
      "Warlord",
      "Crime kingpin",
      "Military overseer",
      "Would-be god",
    ],
    description:
      "The villain at the top. Brilliant, ruthless and certain they're the only one who can save the world, on their terms.",
    strict: {
      size: "Medium",
      creatureType: "Humanoid",
      alignment: "Lawful Evil",
      armorClass: 18,
      hitPoints: 120,
      speed: "30 ft.",
      abilities: [18, 14, 16, 16, 14, 18],
      challenge: "9",
      traits:
        "Legendary Resistance (2/day). If it fails a save, it can choose to succeed instead.\nCommanding Presence. Allies within 60 ft. have advantage on attacks while it can see them.",
      actions:
        "Multiattack. Three Weapon attacks.\nWeapon. Melee attack: +8 to hit, 2d6 + 4 slashing damage.\nDreadful Command (recharge 5–6). Each enemy within 30 ft. makes a DC 16 Wisdom save or is frightened for 1 minute.",
    },
    creative: {
      drive: "Rule everything, forever.",
      harm: 11,
      armor: 3,
      damage: 4,
      tags: ["Leader", "Armored", "Cunning"],
      moves:
        "Strike at what the party loves\nSend an army\nOffer them a place at their side",
    },
  },
]
