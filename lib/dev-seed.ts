// DEV ONLY: sample content the dev account gets after every reset (see
// components/dev-sign-in-button.tsx), so testing doesn't start from an empty
// account. One of each kind of content per rule system:
//   - a dungeon (with one item, plus the matching NPC and creature added)
//   - a character, an NPC and a creature in the library
//   - six items in the Items library, one per rarity
//   - a lore entry and a backstory in the Lore / Backstories libraries
//   - region + world maps in the Maps library, and the world's city map in
//     each dungeon
// Everything is written as the signed-in dev user, so firestore.rules apply
// exactly as they would for content made through the wizards.

import {
  collection,
  doc,
  serverTimestamp,
  setDoc,
  writeBatch,
} from "firebase/firestore"

import type { EntityCollection } from "@/lib/entities"
import { writeNotes } from "@/lib/dungeon-notes"
import { db } from "@/lib/firebase"
import { DEFAULT_PORTRAIT } from "@/lib/portrait"
import { catalogFor } from "@/lib/item-catalog"
import { BASIC_MAPS } from "@/lib/map-catalog"
import { mapCopyFields } from "@/lib/maps"
import type { ItemCategoryId, ItemKind } from "@/lib/items"
import type { Rarity } from "@/lib/rarity"
import type {
  CreativeCharacterSheet,
  CreativeThreatSheet,
} from "@/lib/narrative"
import type { StrictCharacterSheet, StrictStatBlock } from "@/lib/srd5"
import type { SystemId } from "@/lib/systems"
import type { WorldId } from "@/lib/worlds"

type SeedEntity = {
  collection: EntityCollection
  system: SystemId
  world: WorldId
  name: string
  details: Record<string, string>
  sheet:
    | StrictCharacterSheet
    | StrictStatBlock
    | CreativeCharacterSheet
    | CreativeThreatSheet
}

type SeedDungeon = {
  name: string
  type: WorldId
  system: SystemId
  playerIntro: string
  worldStory: string
  equipment: string
  powerSystem: string
  item: {
    name: string
    description: string
    durability: number
    strength: number
    effects: string
    lore: string
    kind: ItemKind
    category: ItemCategoryId
    rarity: Rarity
  }
}

// Maps library seed (lib/map-catalog.ts ids).
const DEV_MAPS = [
  "basic.medieval.region",
  "basic.medieval.world",
  "basic.post-apocalyptic.region",
  "basic.post-apocalyptic.world",
]

// ---- Strict (5E SRD 5.2), medieval ---------------------------------------

const STRICT_CHARACTER: StrictCharacterSheet = {
  species: "human",
  class: "fighter",
  background: "soldier",
  level: 1,
  scoreMethod: "standard",
  baseScores: { str: 15, dex: 13, con: 14, int: 8, wis: 12, cha: 10 },
  bonusMode: "2-1",
  plus2: "str",
  plus1: "con",
  abilities: { str: 17, dex: 13, con: 15, int: 8, wis: 12, cha: 10 },
  classSkills: ["perception", "survival"],
  armorClass: 16,
  maxHp: 12,
  alignment: "Lawful Good",
  backstory:
    "A former shield-bearer of the border watch who left the ranks after her company was lost in the marsh, and now hunts for what took them.",
}

const STRICT_NPC: StrictStatBlock = {
  size: "Medium",
  creatureType: "Humanoid",
  alignment: "Lawful Neutral",
  armorClass: 12,
  hitPoints: 22,
  speed: "30 ft.",
  abilities: { str: 10, dex: 12, con: 12, int: 13, wis: 16, cha: 14 },
  challenge: "1/2",
  traits: "Keeper of Records. Knows the history of every family in the valley.",
  actions:
    "Staff. Melee attack: +2 to hit, 1d6 bludgeoning damage.\nBlessing. One ally within 30 ft. adds 1d4 to its next roll.",
  description:
    "The quiet archivist of the abbey above the keep, who knows more about the flooding than he lets on.",
}

const STRICT_CREATURE: StrictStatBlock = {
  size: "Large",
  creatureType: "Monstrosity",
  alignment: "Unaligned",
  armorClass: 13,
  hitPoints: 45,
  speed: "20 ft., swim 40 ft.",
  abilities: { str: 17, dex: 12, con: 15, int: 3, wis: 12, cha: 5 },
  challenge: "2",
  traits: "Murk Hide. Has advantage on Stealth checks while in water.",
  actions:
    "Bite. Melee attack: +5 to hit, 2d8 + 3 piercing damage.\nDrag Under. A creature it bites must succeed on a DC 13 Strength save or be pulled underwater.",
  description:
    "A long, eel-like hunter that waits beneath the flooded halls for anything that wades too deep.",
}

// ---- Creative (2d6 moves), post-apocalyptic ------------------------------

const CREATIVE_CHARACTER: CreativeCharacterSheet = {
  playbook: "wanderer",
  stats: { might: 1, finesse: 1, wits: 2, heart: -1, spirit: 0 },
  moves: ["pathfinder", "companion"],
  look: "Sun-bleached poncho, goggles pushed up on a shaved head, a dog called Rivet at heel.",
  drive: "Find the last working water purifier before the raiders do.",
  bonds:
    "Mama Vex owes me a favor.\nI don't trust anyone who won't share their water.",
}

const CREATIVE_NPC: CreativeThreatSheet = {
  role: "Scrap trader",
  drive: "Control every trade route through the wastes.",
  harm: 6,
  armor: 1,
  damage: 1,
  tags: ["Social", "Cunning"],
  moves:
    "Offer a deal that's too good to be true\nCall in an old debt\nSend her runners to spread a rumor",
  description:
    "Runs the biggest scrap market in Rustwater out of a beached tanker. Everyone owes her something.",
}

const CREATIVE_CREATURE: CreativeThreatSheet = {
  role: "",
  drive: "Hunt anything that moves after dark.",
  harm: 8,
  armor: 1,
  damage: 2,
  tags: ["Fast", "Swarm", "Territorial"],
  moves:
    "Circle and cut off retreat\nHowl to call the pack\nDrag someone off into the dark",
  description:
    "Hairless, glass-shard-backed dogs that roam the dunes in packs and glitter in the moonlight.",
}

const ENTITIES: SeedEntity[] = [
  {
    collection: "characters",
    system: "strict",
    world: "medieval",
    name: "Sera Ashford",
    details: {
      homeland: "The marsh villages along the Greywater",
      heirloom: "Her captain's dented shield",
    },
    // A portrait (lib/portrait.ts) rides on the sheet.
    sheet: {
      ...STRICT_CHARACTER,
      portrait: {
        ...DEFAULT_PORTRAIT,
        face: "heart",
        hair: "braids",
        hairColor: "#b5452b",
        eyes: "almond",
        eyeColor: "#3f8a6a",
        marks: "freckles",
        outfit: "armor",
        trimColor: "#b9bcc4",
        outfitColor: "#2f4a7a",
        background: "glow",
        backgroundColor: "#c9dbe8",
      },
    } as typeof STRICT_CHARACTER,
  },
  {
    collection: "npcs",
    system: "strict",
    world: "medieval",
    name: "Brother Aldric",
    details: {
      allegiance: "The Abbey of the Tide",
      found: "The abbey library",
    },
    sheet: STRICT_NPC,
  },
  {
    collection: "creatures",
    system: "strict",
    world: "medieval",
    name: "Bog Lurker",
    details: { habitat: "Flooded cellars and marsh pools" },
    sheet: STRICT_CREATURE,
  },
  {
    collection: "characters",
    system: "creative",
    world: "post-apocalyptic",
    name: "Kestrel",
    details: {
      settlement: "Born in the Dry Wells camp",
      scrap: "A hand-cranked radio that still picks up something",
    },
    sheet: {
      ...CREATIVE_CHARACTER,
      portrait: {
        ...DEFAULT_PORTRAIT,
        face: "angular",
        skinColor: "#a26a42",
        hair: "mohawk",
        hairColor: "#1d1a18",
        brows: "angry",
        eyes: "fierce",
        eyeColor: "#c99a2e",
        mouth: "smirk",
        marks: "warpaint",
        eyewear: "goggles",
        outfit: "jacket",
        outfitColor: "#6b5a43",
        trimColor: "#b87333",
        background: "fade",
        backgroundColor: "#f2a65a",
      },
    } as typeof CREATIVE_CHARACTER,
  },
  {
    collection: "npcs",
    system: "creative",
    world: "post-apocalyptic",
    name: "Mama Vex",
    details: { faction: "The Tanker Market", found: "The Rustwater bazaar" },
    sheet: CREATIVE_NPC,
  },
  {
    collection: "creatures",
    system: "creative",
    world: "post-apocalyptic",
    name: "Glassback Hounds",
    details: { habitat: "The glass dunes outside the city" },
    sheet: CREATIVE_CREATURE,
  },
]

const DUNGEONS: SeedDungeon[] = [
  {
    name: "The Sunken Keep",
    type: "medieval",
    system: "strict",
    playerIntro:
      "You've arrived at the edge of the marsh, where an old border keep half sank a generation ago. The villagers say lights have been seen in its tower again.",
    worldStory:
      "A border keep swallowed by the marsh a generation ago. Its lower halls are flooded, and lights have been seen in the tower again.",
    equipment: "Longswords, chain mail, rope, lanterns, marsh boots.",
    powerSystem:
      "Old prayers still work in the abbey; anything older stirs beneath the water.",
    item: {
      name: "Tidewarden's Lantern",
      description: "A brass lantern whose flame burns green underwater.",
      durability: 40,
      strength: 5,
      effects: "Sheds light underwater; creatures in its light can't hide.",
      lore: "Carried by the keep's last watch captain the night it sank.",
      kind: "item",
      category: "tools",
      rarity: "rare",
    },
  },
  {
    name: "Rustwater Wastes",
    type: "post-apocalyptic",
    system: "creative",
    playerIntro:
      "You've come to Rustwater, a scrap city trading in salvage and clean water. Everyone owes someone here, and water is worth more than blood.",
    worldStory:
      "Forty years after the water wars, the city of Rustwater trades in scrap, salvage and the last clean water for a hundred miles.",
    equipment: "Pipe rifles, scrap armor, gas masks, water flasks.",
    powerSystem:
      "Salvaged pre-war tech: solar cells, a few working drones and rumors of a purifier.",
    item: {
      name: "Purifier Core",
      description: "A humming cylinder of pre-war tech, warm to the touch.",
      durability: 25,
      strength: 0,
      effects: "Cleans a day's water for a whole camp.",
      lore: "Everyone in Rustwater would kill for one.",
      kind: "technology",
      category: "devices",
      rarity: "legendary",
    },
  },
]

/** Writes the sample content for `uid` (who must be signed in). */
export async function seedDevContent(uid: string) {
  // Library entities first, with pre-generated ids so the dungeon copies
  // can point back at them via sourceId.
  const entities = ENTITIES.map((entity) => ({
    ...entity,
    ref: doc(collection(db, entity.collection)),
  }))
  const library = writeBatch(db)
  for (const entity of entities) {
    library.set(entity.ref, {
      owner: uid,
      system: entity.system,
      world: entity.world,
      name: entity.name,
      details: entity.details,
      sheet: entity.sheet,
      visibility: "private",
      createdAt: serverTimestamp(),
    })
  }
  // Items library: one catalog item at each rarity, so every rarity color
  // shows up. Medieval for the first three, post-apocalyptic for the rest.
  const LIBRARY_ITEMS = [
    "medieval.weapons.broken.0",
    "medieval.armor.poor.1",
    "medieval.tools.standard.3",
    "post-apocalyptic.weapons.rare.1",
    "post-apocalyptic.consumables.legendary.0",
    "post-apocalyptic.relics.mythical.0",
  ]
  const catalog = [...catalogFor("medieval"), ...catalogFor("post-apocalyptic")]
  for (const id of LIBRARY_ITEMS) {
    const entry = catalog.find((item) => item.id === id)
    if (!entry) continue
    library.set(doc(collection(db, "items")), {
      owner: uid,
      name: entry.name,
      description: entry.description,
      durability: entry.durability,
      strength: entry.strength,
      effects: entry.effects,
      lore: entry.lore,
      kind: entry.kind,
      category: entry.category,
      rarity: entry.rarity,
      visibility: "private",
      createdAt: serverTimestamp(),
    })
  }
  library.set(doc(collection(db, "lore")), {
    owner: uid,
    kind: "lore",
    title: "The Drowned Abbey",
    body: "Three hundred years ago the abbey of Saint Wen slid into the marsh in a single night. The monks' bell still rings under the water when a storm is coming, and the fishers who follow the sound never come home.",
    visibility: "private",
    createdAt: serverTimestamp(),
  })
  library.set(doc(collection(db, "lore")), {
    owner: uid,
    kind: "backstory",
    title: "Sister Maren",
    body: "The last novice to leave the abbey before it sank. She swore she'd never go near water again, and now runs a dry goods stall three days' ride inland. She still wakes at the hour of the bell.",
    visibility: "private",
    createdAt: serverTimestamp(),
  })
  // Maps library: the basic region and world maps for each seeded world.
  for (const id of DEV_MAPS) {
    const map = BASIC_MAPS.find((m) => m.id === id)
    if (!map) continue
    library.set(doc(collection(db, "maps")), {
      ...mapCopyFields(map),
      owner: uid,
      visibility: "private",
      sourceId: `catalog:${map.id}`,
      createdAt: serverTimestamp(),
    })
  }
  await library.commit()

  // Dungeon docs must exist before their subcollections: those rules read
  // the parent dungeon, and a batch's get() only sees the pre-batch state.
  await Promise.all(
    DUNGEONS.map(async ({ item, worldStory, powerSystem, ...dungeon }) => {
      const ref = doc(collection(db, "dungeons"))
      await setDoc(ref, {
        ...dungeon,
        master: uid,
        players: [],
        visibility: "private",
        createdAt: serverTimestamp(),
      })
      // DM-only story and rules (lib/dungeon-notes.ts).
      await writeNotes(ref.id, { worldStory, powerSystem })
      const contents = writeBatch(db)
      contents.set(doc(collection(ref, "items")), {
        ...item,
        visibility: "private",
        createdAt: serverTimestamp(),
      })
      // Add the matching-system NPC and creature, as "Add from library" does.
      for (const entity of entities) {
        if (entity.system !== dungeon.system) continue
        if (entity.collection === "characters") continue
        contents.set(doc(collection(ref, entity.collection)), {
          name: entity.name,
          system: entity.system,
          world: entity.world,
          details: entity.details,
          sheet: entity.sheet,
          visibility: "private",
          sourceId: entity.ref.id,
          createdAt: serverTimestamp(),
        })
      }
      // The world's basic city map, as Import from library would add it.
      const cityMap = BASIC_MAPS.find(
        (m) => m.id === `basic.${dungeon.type}.city`
      )
      if (cityMap) {
        contents.set(doc(collection(ref, "maps")), {
          ...mapCopyFields(cityMap),
          visibility: "private",
          sourceId: `catalog:${cityMap.id}`,
          createdAt: serverTimestamp(),
        })
      }
      await contents.commit()
    })
  )
}
