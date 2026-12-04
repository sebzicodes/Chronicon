// Built-in maps: one basic map for each world type at every scale that
// world allows (lib/maps.ts SCALES_BY_WORLD), ready to copy into a dungeon
// or the Maps library. Template dungeons add their own story maps on top
// (lib/dungeon-templates/maps.ts), which also show up in the picker.
// Every name here is original.

import { DUNGEON_TEMPLATES, templateMaps } from "@/lib/dungeon-templates"
import type { DungeonTypeId } from "@/lib/dungeon-options"
import { marker as m, type MapFields } from "@/lib/maps"

export type CatalogMap = MapFields & {
  /** Stable id: "basic.{world}.{scale}" or "{templateId}.{n}". */
  id: string
  /** Where it's from, shown in the picker ("Basic", a template's name). */
  group: string
}

type BasicMap = Omit<CatalogMap, "id" | "group" | "world">

const BASIC: Record<DungeonTypeId, BasicMap[]> = {
  medieval: [
    {
      name: "Market Town of Ashbury",
      scale: "city",
      seed: 1101,
      description:
        "A walled market town on a river crossing: a keep, a temple, a busy square and the alleys where trouble starts.",
      markers: [
        m("The Keep", 50, 22, "landmark", "The lord's seat and garrison."),
        m(
          "Market Square",
          44,
          50,
          "settlement",
          "Stalls, a well, the gallows."
        ),
        m("Temple of the Dawn", 26, 34, "landmark"),
        m("The Leaky Flagon", 66, 44, "settlement", "Inn and rumor mill."),
        m("Tanners' Row", 22, 68, "site", "Stinking alleys, cheap rooms."),
        m("River Gate", 74, 78, "site"),
      ],
    },
    {
      name: "The Vale of Thornmere",
      scale: "region",
      seed: 1202,
      description:
        "A green valley of farms and forest between the hills and the sea, with one road and too many old ruins.",
      markers: [
        m("Thornmere", 46, 46, "settlement", "The valley's only town."),
        m("Hollin Village", 72, 30, "settlement"),
        m("Saltreach", 18, 60, "settlement", "Fishing port."),
        m(
          "The Old Barrow",
          62,
          70,
          "site",
          "A grave mound older than the kingdom."
        ),
        m("Greywood", 82, 62, "danger", "Wolves and worse."),
        m("Watchstone Tower", 34, 20, "landmark"),
      ],
    },
    {
      name: "The Known Realms",
      scale: "world",
      seed: 1303,
      description:
        "The kingdoms, empires and wild lands as the cartographers of the age know them. The edges are guesses.",
      markers: [
        m("Kingdom of Aldmere", 22, 40, "settlement"),
        m("The Iron Empire", 54, 32, "settlement"),
        m("The Free Cities", 80, 48, "settlement"),
        m("The Ashen Wastes", 58, 70, "danger"),
        m("Isles of the Mist", 88, 78, "site"),
        m(
          "The World's Spine",
          40,
          22,
          "landmark",
          "Mountains no army has crossed."
        ),
      ],
    },
  ],
  "post-apocalyptic": [
    {
      name: "Scrap Hollow",
      scale: "city",
      seed: 2101,
      description:
        "A settlement built from the bones of a shopping mall: walls of car doors, a market in the old atrium.",
      markers: [
        m(
          "The Atrium Market",
          48,
          46,
          "settlement",
          "Trade anything; water costs extra."
        ),
        m("Gatehouse", 18, 50, "landmark"),
        m("The Still", 70, 30, "site", "Fuel and drink, same tank."),
        m("Boss's Office", 52, 18, "landmark"),
        m(
          "Collapsed Wing",
          78,
          70,
          "danger",
          "Unstable. Something nests there."
        ),
        m("Clinic", 32, 74, "settlement"),
      ],
    },
    {
      name: "The Dustbowl Reaches",
      scale: "region",
      seed: 2202,
      description:
        "Broken highways across dry country. Settlements cluster on what water is left; everything else is the wastes.",
      markers: [
        m("Scrap Hollow", 40, 50, "settlement"),
        m("Dry Creek Pumps", 66, 34, "settlement"),
        m("The Old Dam", 22, 24, "landmark", "Cracked, still holding."),
        m("Glass Flats", 74, 72, "danger", "Fused sand and radiation."),
        m("Overpass Camp", 58, 58, "site"),
        m("Downed Airliner", 16, 72, "site", "Picked over, mostly."),
      ],
    },
    {
      name: "The Broken World",
      scale: "world",
      seed: 2303,
      description:
        "What's left after the bombs: a few lit-up regions, a lot of silence, and rumors of green places.",
      markers: [
        m("The Reaches", 26, 44, "settlement"),
        m("The Coastal Enclaves", 70, 34, "settlement"),
        m("Ground Zero", 48, 58, "danger"),
        m(
          "The Green Rumor",
          84,
          72,
          "site",
          "Somebody's always heading there."
        ),
        m("Frozen North", 40, 18, "danger"),
      ],
    },
  ],
  "modern-day": [
    {
      name: "Downtown Riverside",
      scale: "city",
      seed: 3101,
      description:
        "A mid-sized city center: towers, a waterfront, a station and the neighborhoods tourists don't see.",
      markers: [
        m("City Hall", 46, 40, "landmark"),
        m("Central Station", 28, 58, "landmark"),
        m("Waterfront Piers", 74, 74, "site"),
        m("Precinct 4", 62, 28, "settlement"),
        m("Night Market", 36, 22, "settlement"),
        m("Old Warehouse District", 84, 46, "danger"),
      ],
    },
    {
      name: "The Tri-County Area",
      scale: "region",
      seed: 3202,
      description:
        "A city, its suburbs, two small towns and the long roads and woods between them.",
      markers: [
        m("Riverside", 44, 46, "settlement"),
        m("Maple Grove", 70, 28, "settlement"),
        m("Port Calloway", 18, 62, "settlement"),
        m("State Forest", 76, 66, "site"),
        m("Interstate Rest Stop", 56, 74, "site"),
        m("Abandoned Mill", 30, 22, "danger"),
      ],
    },
    {
      name: "The World Today",
      scale: "world",
      seed: 3303,
      description:
        "The globe as it is: nations, capitals and the places where things are quietly going wrong.",
      markers: [
        m("The Western Capital", 22, 38, "settlement"),
        m("The Eastern Capital", 72, 34, "settlement"),
        m("Southern Megacity", 52, 64, "settlement"),
        m("Research Station", 48, 88, "site"),
        m("Disputed Strait", 62, 46, "danger"),
      ],
    },
  ],
  "future-civ": [
    {
      name: "Orbital Hub Kestrel",
      scale: "city",
      seed: 4101,
      description:
        "A spinning ring station: docks at the hub, markets and quarters along the rim, sealed sections nobody talks about.",
      markers: [
        m("Docking Spindle", 50, 20, "station"),
        m("The Promenade", 34, 46, "settlement"),
        m("Hydroponics", 68, 40, "site"),
        m("Security Deck", 62, 70, "landmark"),
        m("Sealed Section 9", 24, 74, "danger"),
        m("Crew Quarters", 82, 64, "settlement"),
      ],
    },
    {
      name: "New Albion Colony",
      scale: "region",
      seed: 4202,
      description:
        "The settled zone of a terraformed world: domes, a spaceport, mining sites and the untamed land beyond.",
      markers: [
        m("Landing City", 46, 44, "settlement"),
        m("Spaceport", 30, 30, "station"),
        m("Dome Three", 68, 56, "settlement"),
        m("Deep Bore Mine", 78, 26, "site"),
        m("The Unterraformed", 20, 74, "danger"),
      ],
    },
    {
      name: "Albion",
      scale: "world",
      seed: 4303,
      description:
        "A half-terraformed planet: green belts around the equator, ice and storm everywhere else.",
      markers: [
        m("Colony Belt", 44, 50, "settlement"),
        m("Polar Station", 50, 12, "station"),
        m("Storm Ocean", 76, 62, "danger"),
        m("Ancient Ruins", 22, 36, "site", "Older than the colony."),
      ],
    },
    {
      name: "The Tau Kestrel System",
      scale: "system",
      seed: 4404,
      description:
        "A yellow star, five worlds, a gas giant with a dozen moons and the jump point that links it to everywhere else.",
      markers: [
        m("Tau Kestrel", 50, 50, "star"),
        m("Cinder", 58, 44, "planet", "Too close to the star."),
        m("Albion", 34, 58, "planet", "The colony world."),
        m("Kestrel Hub", 37, 64, "station"),
        m("Goliath", 76, 30, "planet", "Gas giant and moons."),
        m("Jump Point", 92, 82, "station"),
        m("The Belt", 18, 26, "danger", "Pirates and rocks."),
      ],
    },
  ],
  "type-2-civ": [
    {
      name: "Habitat Ring Lumen",
      scale: "city",
      seed: 5101,
      description:
        "One ring of a Dyson swarm: a thousand kilometers of parks, towers and archives under a captured sun.",
      markers: [
        m("The Spire of Light", 50, 30, "landmark"),
        m("Garden Arc", 26, 46, "settlement"),
        m("Archive Vaults", 72, 40, "site"),
        m("Transit Spindle", 48, 70, "station"),
        m("Quiet Sector", 84, 74, "danger"),
      ],
    },
    {
      name: "The Inner Swarm",
      scale: "region",
      seed: 5202,
      description:
        "The habitat rings and collector arrays closest to the star, where most of the Concord lives.",
      markers: [
        m("Ring Lumen", 40, 40, "settlement"),
        m("Ring Vesper", 64, 56, "settlement"),
        m("Collector Array 3", 22, 70, "site"),
        m("Maintenance Nexus", 74, 24, "station"),
        m("Dark Section", 82, 78, "danger"),
      ],
    },
    {
      name: "Old Earthhome",
      scale: "world",
      seed: 5303,
      description:
        "The homeworld, now a garden and a museum, kept as it was while the civilization lives in the swarm above.",
      markers: [
        m("The First City", 36, 40, "settlement"),
        m("Memorial Sea", 62, 56, "landmark"),
        m("Space Elevator", 50, 26, "station"),
        m("The Wildlands", 78, 34, "site"),
      ],
    },
    {
      name: "The Concord System",
      scale: "system",
      seed: 5404,
      description:
        "A star wrapped in a swarm of collectors, its planets mined or preserved, its outer reaches full of shipyards.",
      markers: [
        m("The Bound Star", 50, 50, "star"),
        m("The Swarm", 58, 40, "station", "Ten billion collectors."),
        m("Earthhome", 36, 60, "planet"),
        m("The Forges", 74, 68, "planet", "A world taken apart for parts."),
        m("Outer Shipyards", 88, 22, "station"),
        m("The Quiet Moon", 20, 24, "danger"),
      ],
    },
    {
      name: "The Near Galaxy",
      scale: "galaxy",
      seed: 5505,
      description:
        "The Concord's reach across its spiral arm: settled stars, silent ones and a few no one goes near.",
      markers: [
        m("Concord Home", 62, 58, "star"),
        m("The Daughter Stars", 70, 38, "settlement"),
        m("The Silent Cluster", 30, 30, "danger"),
        m("Makers' Ruin", 24, 70, "site"),
        m("Core Gate", 50, 48, "station"),
      ],
    },
  ],
}

export const BASIC_MAPS: CatalogMap[] = Object.entries(BASIC).flatMap(
  ([world, maps]) =>
    maps.map((map) => ({
      ...map,
      world: world as DungeonTypeId,
      id: `basic.${world}.${map.scale}`,
      group: "Basic",
    }))
)

/** Template dungeons' story maps, grouped under the template's name. */
export const TEMPLATE_CATALOG_MAPS: CatalogMap[] = DUNGEON_TEMPLATES.flatMap(
  (template) =>
    templateMaps(template).map((map, i) => ({
      ...map,
      id: `${template.id}.${i}`,
      group: template.name,
    }))
)

/** Every built-in map for a world type: basic ones, then template maps. */
export function catalogMapsFor(world: DungeonTypeId): CatalogMap[] {
  return [...BASIC_MAPS, ...TEMPLATE_CATALOG_MAPS].filter(
    (map) => map.world === world
  )
}
