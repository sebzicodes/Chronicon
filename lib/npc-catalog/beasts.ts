// 10 built-in beasts, set up for both rule systems, each loading with a
// world-appropriate name (a dire wolf in a medieval world is a rad wolf in
// the wastes and a gene-hound on a starship). Stat blocks use SRD sizes,
// creature types and CRs; all names and text are original.

import type { CatalogEntityDef } from "./types"

export const CATALOG_BEASTS: CatalogEntityDef[] = [
  {
    id: "wolf-pack",
    names: [
      "Dire Wolves",
      "Rad Wolves",
      "Feral Dog Pack",
      "Gene-Hounds",
      "Hardlight Stalkers",
    ],
    roles: [
      "Pack hunters",
      "Mutated pack hunters",
      "Wild dogs",
      "Engineered hunting hounds",
      "Light-shaped pack hunters",
    ],
    description:
      "Hunt in packs, circle their prey and go for the weakest. Where there's one, there are five more.",
    strict: {
      size: "Large",
      creatureType: "Beast",
      alignment: "Unaligned",
      armorClass: 14,
      hitPoints: 37,
      speed: "50 ft.",
      abilities: [17, 15, 15, 3, 12, 7],
      challenge: "1",
      traits:
        "Keen Hearing and Smell. Has advantage on Perception checks that use hearing or smell.\nPack Tactics. Has advantage on attacks against a creature an ally is next to.",
      actions:
        "Bite. Melee attack: +5 to hit, 2d6 + 3 piercing damage; a Medium or smaller target makes a DC 13 Strength save or is knocked prone.",
    },
    creative: {
      drive: "Run the prey down together.",
      harm: 6,
      armor: 1,
      damage: 2,
      tags: ["Swarm", "Fast", "Territorial"],
      moves:
        "Circle and cut off retreat\nDrag someone down\nHowl to call the rest",
    },
  },
  {
    id: "rat-swarm",
    names: [
      "Plague Rats",
      "Glow Rats",
      "Subway Rats",
      "Vent Swarm",
      "Nanite Mites",
    ],
    roles: [
      "Vermin swarm",
      "Glowing vermin swarm",
      "Rat swarm",
      "Ship vermin",
      "Rogue repair swarm",
    ],
    description:
      "A seething carpet of tiny bodies that pours out of the walls and eats everything it covers.",
    strict: {
      size: "Medium",
      creatureType: "Beast",
      alignment: "Unaligned",
      armorClass: 10,
      hitPoints: 24,
      speed: "30 ft., climb 20 ft.",
      abilities: [9, 11, 9, 2, 10, 3],
      challenge: "1/4",
      traits:
        "Swarm. Can occupy another creature's space and move through openings as small as a few inches. Can't regain hit points.",
      actions:
        "Bites. Melee attack: +2 to hit, 2d6 piercing damage, or 1d6 if the swarm has half its hit points or fewer.",
    },
    creative: {
      drive: "Eat everything.",
      harm: 5,
      armor: 0,
      damage: 1,
      tags: ["Swarm", "Lurker"],
      moves: "Pour out of the walls\nSpoil the supplies\nSpread sickness",
    },
  },
  {
    id: "bear",
    names: [
      "Cave Bear",
      "Two-Headed Bear",
      "Grizzly",
      "Ice-World Bruin",
      "Grown Titan-Bear",
    ],
    roles: [
      "Great bear",
      "Mutant bear",
      "Grizzly bear",
      "Alien apex bear",
      "Engineered bear",
    ],
    description:
      "Massive, strong and short-tempered. Defends its den with everything it has.",
    strict: {
      size: "Large",
      creatureType: "Beast",
      alignment: "Unaligned",
      armorClass: 11,
      hitPoints: 42,
      speed: "40 ft., climb 30 ft.",
      abilities: [19, 10, 16, 2, 13, 7],
      challenge: "1",
      traits: "Keen Smell. Has advantage on Perception checks that use smell.",
      actions:
        "Multiattack. One Bite and one Claws attack.\nBite. Melee attack: +6 to hit, 1d8 + 4 piercing damage.\nClaws. Melee attack: +6 to hit, 2d6 + 4 slashing damage.",
    },
    creative: {
      drive: "Protect the den.",
      harm: 8,
      armor: 1,
      damage: 3,
      tags: ["Brute", "Territorial"],
      moves:
        "Charge without warning\nMaul someone and drag them off\nTear through cover",
    },
  },
  {
    id: "giant-spider",
    names: [
      "Giant Spider",
      "Glass Weaver",
      "Tunnel Spider",
      "Hull Crawler",
      "Lattice Spinner",
    ],
    roles: [
      "Web-spinning hunter",
      "Mutant spider",
      "Oversized spider",
      "Alien ambusher",
      "Lattice-spinning ambusher",
    ],
    description:
      "Lurks in webs strung across dark places and waits for something to blunder in.",
    strict: {
      size: "Large",
      creatureType: "Beast",
      alignment: "Unaligned",
      armorClass: 14,
      hitPoints: 26,
      speed: "30 ft., climb 30 ft.",
      abilities: [14, 16, 12, 2, 11, 4],
      challenge: "1",
      traits:
        "Spider Climb. Can climb any surface, including ceilings.\nWeb Sense. Knows the location of any creature touching its web.",
      actions:
        "Bite. Melee attack: +5 to hit, 1d8 + 3 piercing damage, plus 2d8 poison damage (DC 11 Constitution save for half).\nWeb (recharge 5–6). Ranged attack: +5 to hit, range 30/60 ft., the target is restrained (escape DC 12).",
    },
    creative: {
      drive: "Wrap it up and wait.",
      harm: 5,
      armor: 1,
      damage: 2,
      tags: ["Lurker", "Cunning"],
      moves:
        "Drop from above\nTangle someone in web\nPull someone into the dark",
    },
  },
  {
    id: "boar",
    names: [
      "Tusked Boar",
      "Rust Hog",
      "Feral Hog",
      "Armored Grazer",
      "Ram-Beast",
    ],
    roles: [
      "Giant boar",
      "Scrap-plated hog",
      "Wild hog",
      "Armored herd beast",
      "Engineered charger",
    ],
    description:
      "Thick-skinned and furious when cornered. Charges first and never thinks about it.",
    strict: {
      size: "Large",
      creatureType: "Beast",
      alignment: "Unaligned",
      armorClass: 12,
      hitPoints: 42,
      speed: "40 ft.",
      abilities: [17, 10, 16, 2, 7, 5],
      challenge: "2",
      traits:
        "Charge. If it moves 20 ft. straight toward a target and hits with Tusk, the target takes an extra 2d6 damage and makes a DC 13 Strength save or is knocked prone.\nRelentless (recharges after a rest). If reduced to 0 hit points by 10 damage or less, drops to 1 instead.",
      actions: "Tusk. Melee attack: +5 to hit, 2d6 + 3 slashing damage.",
    },
    creative: {
      drive: "Get the threat away from the herd.",
      harm: 7,
      armor: 2,
      damage: 2,
      tags: ["Brute", "Armored"],
      moves:
        "Charge and knock someone flat\nKeep coming after a killing blow\nStampede the herd",
    },
  },
  {
    id: "serpent",
    names: [
      "Marsh Viper",
      "Dune Adder",
      "Rattlesnake",
      "Neurotoxin Eel",
      "Venom-Coil",
    ],
    roles: [
      "Venomous snake",
      "Mutant adder",
      "Rattlesnake",
      "Alien eel",
      "Engineered serpent",
    ],
    description:
      "Small, fast and deadly. Hides where hands and feet go, and strikes before anyone sees it.",
    strict: {
      size: "Medium",
      creatureType: "Beast",
      alignment: "Unaligned",
      armorClass: 14,
      hitPoints: 11,
      speed: "30 ft., swim 30 ft.",
      abilities: [10, 18, 11, 2, 10, 3],
      challenge: "1/4",
      traits:
        "Blindsight. Senses everything within 10 ft. without needing to see.",
      actions:
        "Bite. Melee attack: +6 to hit, 1d4 + 4 piercing damage, plus 3d6 poison damage (DC 11 Constitution save for half).",
    },
    creative: {
      drive: "Strike at anything that comes close.",
      harm: 2,
      armor: 0,
      damage: 3,
      tags: ["Lurker", "Fast"],
      moves:
        "Strike from where someone's about to step\nPoison someone, slowly\nSlither away into a crack",
    },
  },
  {
    id: "carrion-flock",
    names: [
      "Carrion Crows",
      "Bone Vultures",
      "Pigeon Swarm",
      "Scav Drones",
      "Light-Moths",
    ],
    roles: [
      "Carrion flock",
      "Mutant vultures",
      "City bird swarm",
      "Feral salvage drones",
      "Energy-hungry swarm",
    ],
    description:
      "A cloud of wings and beaks that follows the dying and pecks at the living.",
    strict: {
      size: "Medium",
      creatureType: "Beast",
      alignment: "Unaligned",
      armorClass: 12,
      hitPoints: 24,
      speed: "10 ft., fly 50 ft.",
      abilities: [6, 14, 8, 3, 12, 6],
      challenge: "1/4",
      traits:
        "Swarm. Can occupy another creature's space. Can't regain hit points.\nFlyby. Doesn't provoke opportunity attacks when it flies out of reach.",
      actions:
        "Beaks. Melee attack: +4 to hit, 2d6 piercing damage, or 1d6 if the swarm has half its hit points or fewer.",
    },
    creative: {
      drive: "Feed on what's falling.",
      harm: 4,
      armor: 0,
      damage: 1,
      tags: ["Swarm", "Fast"],
      moves:
        "Blind someone in a storm of wings\nGather over the weakest\nLead something bigger to the party",
    },
  },
  {
    id: "lurker",
    names: [
      "Bog Crocodile",
      "Sludge Gator",
      "Sewer Alligator",
      "Ballast-Tank Lurker",
      "Coolant Leviathan",
    ],
    roles: [
      "Giant crocodile",
      "Mutant gator",
      "Sewer alligator",
      "Aquatic ambusher",
      "Coolant-dwelling predator",
    ],
    description:
      "Waits motionless under dark water, then drags its prey under and rolls.",
    strict: {
      size: "Large",
      creatureType: "Beast",
      alignment: "Unaligned",
      armorClass: 13,
      hitPoints: 52,
      speed: "20 ft., swim 40 ft.",
      abilities: [18, 10, 15, 2, 10, 5],
      challenge: "2",
      traits:
        "Hold Breath. Can stay underwater for 30 minutes.\nStill Water. Has advantage on Stealth checks while underwater.",
      actions:
        "Bite. Melee attack: +6 to hit, 2d8 + 4 piercing damage; the target is grappled (escape DC 14) and dragged underwater on its next turn.",
    },
    creative: {
      drive: "Wait. Then take.",
      harm: 8,
      armor: 2,
      damage: 3,
      tags: ["Lurker", "Brute"],
      moves:
        "Burst out of the water\nDrag someone under\nVanish beneath the surface",
    },
  },
  {
    id: "big-cat",
    names: [
      "Shadow Panther",
      "Ash Cat",
      "Escaped Tiger",
      "Phase Cat",
      "Void Prowler",
    ],
    roles: [
      "Stalking great cat",
      "Mutant big cat",
      "Escaped zoo tiger",
      "Engineered stalker",
      "Shadow-shifting stalker",
    ],
    description:
      "A patient, silent stalker that picks one target and follows it for miles before it strikes.",
    strict: {
      size: "Large",
      creatureType: "Beast",
      alignment: "Unaligned",
      armorClass: 13,
      hitPoints: 45,
      speed: "40 ft., climb 30 ft.",
      abilities: [17, 16, 14, 3, 12, 8],
      challenge: "2",
      traits:
        "Pounce. If it moves 20 ft. straight toward a creature and hits with Claw, the target makes a DC 13 Strength save or is knocked prone, and it can Bite as a bonus action.\nStalker. Has advantage on Stealth checks in dim light or darkness.",
      actions:
        "Claw. Melee attack: +5 to hit, 1d8 + 3 slashing damage.\nBite. Melee attack: +5 to hit, 1d10 + 3 piercing damage.",
    },
    creative: {
      drive: "Pick one and follow it.",
      harm: 6,
      armor: 1,
      damage: 3,
      tags: ["Lurker", "Fast"],
      moves:
        "Strike from the dark at the one alone\nVanish before anyone fights back\nLeave a sign that it's still watching",
    },
  },
  {
    id: "behemoth",
    names: [
      "Mountain Wyrm-Ox",
      "The Dust Leviathan",
      "Escaped Test Subject",
      "Planet-Eater Larva",
      "Star-Grazer",
    ],
    roles: [
      "Colossal beast",
      "Giant mutant beast",
      "Rampaging lab creature",
      "Alien megafauna",
      "Space-dwelling behemoth",
    ],
    description:
      "So big it's a landmark. The ground shakes as it walks, and whole settlements move out of its way.",
    strict: {
      size: "Huge",
      creatureType: "Beast",
      alignment: "Unaligned",
      armorClass: 15,
      hitPoints: 126,
      speed: "40 ft.",
      abilities: [24, 9, 21, 3, 11, 6],
      challenge: "7",
      traits:
        "Siege Monster. Deals double damage to objects and structures.\nTrampling Charge. If it moves 20 ft. straight toward a creature and hits with Gore, the target makes a DC 18 Strength save or is knocked prone and stomped for 3d10 bludgeoning damage.",
      actions:
        "Multiattack. One Gore and one Stomp attack.\nGore. Melee attack: +10 to hit, 3d8 + 7 piercing damage.\nStomp. Melee attack: +10 to hit, 3d10 + 7 bludgeoning damage against a prone creature.",
    },
    creative: {
      drive: "Go where it wants. Nothing stops it.",
      harm: 12,
      armor: 3,
      damage: 5,
      tags: ["Huge", "Brute", "Territorial"],
      moves:
        "Flatten something that was supposed to be safe\nShrug off a blow that should have killed it\nDrive everything else before it",
    },
  },
]
