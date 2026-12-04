// Story maps for each template dungeon (lib/dungeon-templates), keyed by
// template id ("{system}-{world}"). Each template gets a world map, a couple
// of region maps, and a map for every town or place to explore; the future
// and Type II templates add their star system (and galaxy). Scales follow
// SCALES_BY_WORLD in lib/maps.ts. They're written into the dungeon when it's
// created from the template (lib/create-from-template.ts) and also offered
// in the map pickers under the template's name. All names are original.

import { marker as m, type MapFields } from "@/lib/maps"

type TemplateMap = Omit<MapFields, "world">

export const TEMPLATE_MAPS: Record<string, TemplateMap[]> = {
  // ---- Strict ------------------------------------------------------------

  "strict-medieval": [
    {
      name: "The Kingdom of Ondrel",
      scale: "world",
      seed: 6101,
      description:
        "The realm Marrowford belongs to: a river kingdom of farms and abbeys, with the fens on its southern edge.",
      markers: [
        m(
          "Kingsmouth",
          46,
          34,
          "settlement",
          "The capital, three weeks' ride north."
        ),
        m("The Marrow Fens", 40, 70, "site", "Where the adventure is."),
        m("Saint Ondra's Pilgrim Road", 58, 52, "landmark"),
        m("The Grey Coast", 78, 40, "settlement"),
        m("The Hollow Hills", 20, 30, "danger"),
      ],
    },
    {
      name: "The Marrow Fens",
      scale: "region",
      seed: 6102,
      description:
        "Reed beds, black water and causeways. Marrowford sits on the dry edge; the abbey's bell tower rises from the middle of the marsh.",
      markers: [
        m(
          "Marrowford",
          22,
          40,
          "settlement",
          "Start here. The reeve pays in silver."
        ),
        m(
          "The Sunken Abbey",
          62,
          52,
          "site",
          "The bell tower, out of the reeds."
        ),
        m(
          "Old Causeway",
          42,
          46,
          "landmark",
          "Half under water. Skiffs are safer."
        ),
        m("Herbalist's Stilt Hut", 34, 72, "settlement"),
        m(
          "Bandit Landing",
          74,
          30,
          "danger",
          "Where Mara's crew ties up its boats."
        ),
        m("Frog Shallows", 52, 74, "danger"),
      ],
    },
    {
      name: "The Ondrel Lowlands",
      scale: "region",
      seed: 6103,
      description:
        "The farmland north of the fens, along the pilgrim road. Where the silver comes from, and where rumors travel.",
      markers: [
        m("Marrowford", 30, 76, "settlement"),
        m(
          "Abbot's Crossing",
          48,
          50,
          "settlement",
          "A bridge town that hasn't seen pilgrims in forty years."
        ),
        m("Wayside Shrine", 62, 34, "landmark"),
        m("The Mill at Tewe", 76, 60, "site"),
        m("Gibbet Hill", 20, 34, "danger"),
      ],
    },
    {
      name: "Marrowford",
      scale: "city",
      seed: 6104,
      description:
        "A muddy town of 300 on stilts and mounds. Bread is still left at the water's edge for the monks.",
      markers: [
        m("Reeve's Hall", 46, 30, "landmark", "Reeve Aldric pays the bounty."),
        m("The Bell & Bucket", 34, 52, "settlement", "The town's only inn."),
        m("Smithy", 62, 44, "settlement", "One suit of chain mail for sale."),
        m("Herbalist", 24, 70, "settlement"),
        m("Skiff Jetty", 74, 74, "site", "Boats for hire, 2 sp a day."),
      ],
    },
    {
      name: "The Abbey of Saint Ondra",
      scale: "city",
      seed: 6105,
      description:
        "The drowned abbey, floor by floor. Easy at the top, deadly at the bottom.",
      markers: [
        m(
          "The Bell Tower",
          50,
          16,
          "landmark",
          "Safe to long rest once barred."
        ),
        m(
          "The Cloister",
          30,
          40,
          "site",
          "Floor 1 · easy. Frogs, rats, the lay brother's journal."
        ),
        m(
          "The Scriptorium",
          64,
          46,
          "site",
          "Floor 2 · medium. Mara's bandits."
        ),
        m(
          "The Undercroft",
          46,
          74,
          "danger",
          "Floor 3 · hard. The Prior and the relic."
        ),
        m("Drowned Gardens", 20, 70, "danger"),
      ],
    },
  ],

  "strict-post-apocalyptic": [
    {
      name: "The Scorched Continent",
      scale: "world",
      seed: 6201,
      description:
        "Ninety years after the bombs. Crater Town is one of the few lights left in the middle of it.",
      markers: [
        m("Crater Town", 46, 50, "settlement"),
        m("The Old Highway", 60, 42, "landmark", "Rust Fang territory."),
        m("The Glass Sea", 72, 66, "danger"),
        m("Northern Holdouts", 34, 24, "settlement"),
      ],
    },
    {
      name: "The Crater Basin",
      scale: "region",
      seed: 6202,
      description:
        "The bowl around Crater Town: scrub, dry wash and the hillside that split open last week.",
      markers: [
        m(
          "Crater Town",
          40,
          56,
          "settlement",
          "400 people in an old impact bowl."
        ),
        m("Bunker 9", 58, 30, "site", "The blast door in the split hillside."),
        m("Quake Scar", 66, 38, "landmark"),
        m("Rust Fang Camp", 82, 64, "danger", "Six days out, and coming."),
        m("Dry Wash Well", 22, 34, "settlement"),
      ],
    },
    {
      name: "The Rust Highway",
      scale: "region",
      seed: 6203,
      description:
        "The broken interstate the caravans use. The Rust Fang take a tenth of every load.",
      markers: [
        m("Crater Town Turnoff", 18, 60, "settlement"),
        m(
          "Toll Bridge",
          40,
          46,
          "danger",
          "A rusted tooth on every refusing door."
        ),
        m("Overturned Tanker", 58, 62, "site"),
        m("Fang Hold", 78, 36, "danger", "Jax Corrow's base."),
      ],
    },
    {
      name: "Crater Town",
      scale: "city",
      seed: 6204,
      description:
        "Shacks and shipping containers in the bowl of a crater, built on the belief that lightning never strikes twice.",
      markers: [
        m(
          "Council Hall",
          48,
          40,
          "landmark",
          "Councilor Haskins trades the purifier."
        ),
        m("Water Tower", 30, 28, "landmark"),
        m("Scrap Market", 60, 58, "settlement"),
        m("Clinic", 26, 64, "settlement"),
        m("North Gate", 52, 12, "site"),
      ],
    },
    {
      name: "Bunker 9",
      scale: "city",
      seed: 6205,
      description:
        "Three levels under the hill. Every long rest inside costs a day on the clock.",
      markers: [
        m("Blast Door", 50, 12, "landmark"),
        m(
          "Level A · Decontamination",
          30,
          34,
          "danger",
          "Easy. Turrets and radiation pockets."
        ),
        m(
          "Level B · Habitation",
          64,
          52,
          "site",
          "Medium. The descendants, while the lights stay on."
        ),
        m("Level C · Reactor", 44, 80, "danger", "Hard. The security machine."),
        m("Armory", 80, 30, "site", "What the Rust Fang want."),
      ],
    },
  ],

  "strict-modern-day": [
    {
      name: "The World of Hollis Biotech",
      scale: "world",
      seed: 6301,
      description:
        "A company with no website and offices that don't officially exist, on three continents.",
      markers: [
        m("The City (Hollis Tower)", 26, 40, "settlement"),
        m("Offshore Holding Co.", 50, 60, "site"),
        m("Research Annex", 72, 30, "danger"),
      ],
    },
    {
      name: "The Metro Area",
      scale: "region",
      seed: 6302,
      description:
        "The city and its edges: where the employer lives, where the night shift fled, where the firm hides its waste.",
      markers: [
        m("Downtown", 44, 44, "settlement", "Hollis Tower."),
        m("Employer's Apartment", 60, 30, "settlement", "Dr. Reyes, nervous."),
        m("Night Shift Motel", 24, 62, "site", "Two of the 23 are still here."),
        m("Hollis Disposal Site", 78, 70, "danger"),
      ],
    },
    {
      name: "Downtown Core",
      scale: "region",
      seed: 6303,
      description:
        "The blocks around Hollis Tower: approach routes, overwatch and where security parks.",
      markers: [
        m("Hollis Tower", 50, 48, "landmark"),
        m("Parking Garage", 32, 62, "site", "Service entrance to the tower."),
        m(
          "Rooftop Across the Street",
          68,
          30,
          "site",
          "Line of sight to floor 38."
        ),
        m(
          "Private Security Depot",
          80,
          70,
          "danger",
          "Alarm 5: they come from here."
        ),
      ],
    },
    {
      name: "Hollis Tower",
      scale: "city",
      seed: 6304,
      description:
        "Forty storeys of glass. Alarm track: at 3 the doors seal, at 5 private security arrives.",
      markers: [
        m("Lobby", 50, 84, "site", "Easy. Guards, cameras, keycards."),
        m(
          "Floors 10–30",
          40,
          54,
          "site",
          "Medium. Flickering lights, eaten wiring."
        ),
        m("Floor 37", 62, 34, "landmark"),
        m(
          "Floor 38 · The Lab",
          50,
          20,
          "danger",
          "Hard. The experiment, the drive."
        ),
        m("Ventilation Shafts", 76, 50, "danger"),
      ],
    },
  ],

  "strict-future-civ": [
    {
      name: "The Port System",
      scale: "system",
      seed: 6401,
      description:
        "The system the Meridian reappeared in: a Port Authority station, two inhabited worlds, and the ship at the edge.",
      markers: [
        m("Haldane's Star", 46, 50, "star"),
        m(
          "Port Authority Station",
          56,
          44,
          "station",
          "Salvage rights are issued here."
        ),
        m("Verity", 34, 62, "planet", "The inner colony world."),
        m("Ashfall", 66, 66, "planet"),
        m(
          "The Meridian",
          90,
          18,
          "danger",
          "At the edge of the system, broadcasting."
        ),
      ],
    },
    {
      name: "Verity",
      scale: "world",
      seed: 6402,
      description:
        "The colony world the Meridian's sleepers have relatives on. Everyone here has an opinion about waking them.",
      markers: [
        m("Port City", 40, 44, "settlement"),
        m("Families of the Meridian", 62, 36, "settlement"),
        m("Orbital Elevator", 50, 20, "station"),
      ],
    },
    {
      name: "The Outer Reach",
      scale: "region",
      seed: 6403,
      description:
        "The empty edge of the system where the Meridian drifts, and where the salvage crew is already parked.",
      markers: [
        m("The Meridian", 50, 50, "site"),
        m(
          "Salvage Tug Kessel",
          30,
          36,
          "danger",
          "Already aboard, wants the cargo."
        ),
        m("Your Ship", 70, 64, "station"),
      ],
    },
    {
      name: "The Meridian",
      scale: "city",
      seed: 6404,
      description:
        "A colony ship in four decks, with 4,000 sleepers and one AI that learned a new language.",
      markers: [
        m("Cargo Deck", 26, 70, "site", "Easy. Maintenance robots."),
        m(
          "Cryo Deck",
          46,
          50,
          "danger",
          "Medium. Half the pods are open. Something nests."
        ),
        m(
          "Engineering",
          70,
          66,
          "danger",
          "Medium. Three checks before it vents."
        ),
        m("Bridge", 56, 18, "site", "Hard. MERIDIAN, the ship's AI."),
        m("Docking Collar", 14, 40, "landmark"),
      ],
    },
  ],

  "strict-type-2-civ": [
    {
      name: "The Concord's Reach",
      scale: "galaxy",
      seed: 6501,
      description:
        "The Concord's home and the star that shouldn't exist, where the Splinter builds.",
      markers: [
        m("The Concord", 60, 54, "star"),
        m(
          "The Impossible Star",
          28,
          34,
          "danger",
          "Behind the Gate. Not on any chart."
        ),
        m("Old Survey Beacons", 78, 30, "site"),
      ],
    },
    {
      name: "The Concord System",
      scale: "system",
      seed: 6502,
      description:
        "A star wrapped in ten billion collectors. Sections are going dark, and the dark is moving inward.",
      markers: [
        m("The Bound Star", 50, 50, "star"),
        m(
          "Habitat Rings",
          42,
          58,
          "settlement",
          "Nine days until the outages reach them."
        ),
        m("Collector Array 7", 66, 36, "danger", "The last section to vanish."),
        m("The Archive Ring", 30, 30, "station"),
        m("The Gate", 88, 76, "danger", "Hidden. DC 18 Investigation."),
      ],
    },
    {
      name: "The Swarm Shell",
      scale: "region",
      seed: 6503,
      description: "The arrays around Collector 7, where the traces start.",
      markers: [
        m("Collector Array 7", 50, 46, "site"),
        m("Array 6 (dark)", 30, 60, "danger"),
        m(
          "Maintenance Node Thel",
          70,
          30,
          "station",
          "A maintenance mind that wants to be asked."
        ),
      ],
    },
    {
      name: "The Archive Ring",
      scale: "city",
      seed: 6504,
      description:
        "A living archive that answers in riddles and remembers every liar.",
      markers: [
        m("The Reading Halls", 40, 40, "site"),
        m("Speaker Oriel's Rooms", 66, 30, "settlement"),
        m(
          "The Sealed Stacks",
          56,
          72,
          "danger",
          "Where Oriel buried the plans."
        ),
      ],
    },
    {
      name: "The Gate",
      scale: "city",
      seed: 6505,
      description:
        "A pocket of space around a star that shouldn't exist, and a second swarm half built.",
      markers: [
        m("The Threshold", 20, 50, "landmark"),
        m("Splinter Shipyards", 50, 34, "danger", "Kael's people."),
        m("The Second Swarm", 72, 60, "site"),
      ],
    },
  ],

  // ---- Creative ----------------------------------------------------------

  "creative-medieval": [
    {
      name: "The Crownless Kingdom",
      scale: "world",
      seed: 7101,
      description:
        "A kingdom with no king, an early winter and three claimants gathering swords.",
      markers: [
        m("The Capital", 46, 42, "settlement"),
        m("The Iron Claimant's Camp", 64, 30, "danger"),
        m("Pilgrim Country", 28, 60, "site"),
        m("The Failed East", 80, 56, "danger", "Where the harvest failed."),
      ],
    },
    {
      name: "The Crownlands",
      scale: "region",
      seed: 7102,
      description:
        "The farms and roads around the capital, emptying as winter comes.",
      markers: [
        m("The Capital", 48, 46, "settlement"),
        m("Morrow's Muster Field", 68, 28, "danger", "General Hesk's army."),
        m(
          "Barefoot Shrine",
          24,
          62,
          "landmark",
          "Mother Ysolde preaches here."
        ),
        m("Emptied Village", 70, 70, "site", "Gone overnight."),
        m("Wolfwood", 30, 24, "danger"),
      ],
    },
    {
      name: "The Pilgrim Road",
      scale: "region",
      seed: 7103,
      description:
        "Where the Pale Pilgrims walk and villages burn their lords' banners.",
      markers: [
        m("Ashen Ford", 30, 40, "settlement", "Banner burned."),
        m("The Miracle Stone", 54, 56, "landmark"),
        m("Capital Road", 78, 30, "site"),
      ],
    },
    {
      name: "The Capital",
      scale: "city",
      seed: 7104,
      description: "Walls, granaries and a court full of knives.",
      markers: [
        m(
          "The Throne Hall",
          48,
          24,
          "landmark",
          "The Hollow Crown waits on its cushion."
        ),
        m(
          "The Three Granaries",
          70,
          50,
          "site",
          "Whoever holds them holds the city."
        ),
        m("Bread Market", 38, 54, "danger", "Riots start here."),
        m("Physician's Empty House", 24, 36, "site"),
        m("Pilgrims' Gate", 50, 84, "site"),
      ],
    },
  ],

  "creative-post-apocalyptic": [
    {
      name: "The Long Road",
      scale: "world",
      seed: 7201,
      description:
        "A hundred miles of dust in every direction, and one clean well.",
      markers: [
        m("Haven", 44, 48, "settlement"),
        m("The Glowing River", 64, 44, "danger"),
        m("Convoy Route", 26, 34, "danger"),
      ],
    },
    {
      name: "The Haven Flats",
      scale: "region",
      seed: 7202,
      description: "Haven, its ridge and the roads the Convoy will come down.",
      markers: [
        m("Haven", 40, 52, "settlement"),
        m("The Ridge", 58, 26, "danger", "Scouts were seen here."),
        m("Old Gas Station", 22, 36, "site"),
        m("Salvage Yard", 26, 72, "site"),
      ],
    },
    {
      name: "The Green Country",
      scale: "region",
      seed: 7203,
      description:
        "East of Haven, where the river glows at night and the Green Cult gathers.",
      markers: [
        m(
          "The Glowing River",
          50,
          46,
          "danger",
          "Animals that drink from it change."
        ),
        m("Cult Camp", 66, 34, "settlement", "Sister Verdigris."),
        m("Drowned Town", 34, 66, "site"),
      ],
    },
    {
      name: "Haven",
      scale: "city",
      seed: 7204,
      description:
        "A town built around the last clean well for a hundred miles.",
      markers: [
        m(
          "The Well",
          50,
          46,
          "landmark",
          "Two hundred feet down. Half as full."
        ),
        m("Keeper's House", 62, 36, "settlement"),
        m("The Wall", 50, 14, "site"),
        m("Ration Hall", 34, 60, "settlement"),
        m("Pump House", 66, 64, "danger", "Sabotage target."),
      ],
    },
  ],

  "creative-modern-day": [
    {
      name: "The Coast",
      scale: "world",
      seed: 7301,
      description:
        "A long cold coastline. Harrow Bay is a dot on it most maps leave off.",
      markers: [
        m("Harrow Bay", 36, 44, "settlement"),
        m(
          "State Capital",
          62,
          30,
          "settlement",
          "Where the investigators come from."
        ),
        m("The Deep Trench", 20, 70, "danger"),
      ],
    },
    {
      name: "Harrow County",
      scale: "region",
      seed: 7302,
      description:
        "The bay, the cannery, the woods and the long road out of town.",
      markers: [
        m("Harrow Bay", 40, 50, "settlement"),
        m("The Lighthouse", 18, 34, "landmark", "Closed since 1987."),
        m("Whitcombe Cannery", 56, 60, "site"),
        m("Route 9 Pull-off", 74, 30, "site", "Where Ivy's car was found."),
        m("Wreck Point", 22, 72, "danger"),
      ],
    },
    {
      name: "The Bay",
      scale: "region",
      seed: 7303,
      description:
        "The water itself: the fishing grounds, the wrecks of 1923, and where the tide comes in wrong.",
      markers: [
        m("Fishing Grounds", 46, 44, "site"),
        m("1923 Wrecks", 30, 60, "danger"),
        m("Dead Fish Beach", 66, 70, "danger"),
      ],
    },
    {
      name: "Harrow Bay",
      scale: "city",
      seed: 7304,
      description: "A fishing town of 3,000 where everyone has a theory.",
      markers: [
        m("Seaside Diner", 40, 54, "site", "Ivy's last shift."),
        m("Sheriff's Office", 58, 40, "landmark"),
        m("Mayor's House", 30, 28, "settlement"),
        m("Library", 66, 22, "site", "The microfilm is always missing."),
        m("Harbor", 52, 82, "site"),
      ],
    },
  ],

  "creative-future-civ": [
    {
      name: "The Border Systems",
      scale: "system",
      seed: 7401,
      description:
        "No one's star: the Hegemony on one side, the Free Worlds on the other.",
      markers: [
        m("Tessaly's Star", 50, 50, "star"),
        m("Tessaly Station", 60, 44, "station"),
        m("Hegemony Fleet", 18, 30, "danger"),
        m("Free Worlds Fleet", 84, 72, "danger"),
        m("Mined-out Asteroid", 40, 70, "site"),
      ],
    },
    {
      name: "Corin",
      scale: "world",
      seed: 7402,
      description:
        "The nearest habitable world, half Hegemony, half Free. The war started here last time.",
      markers: [
        m("Hegemony Enclave", 30, 40, "settlement"),
        m("Free City", 68, 52, "settlement"),
        m("The Old Front", 50, 46, "danger"),
      ],
    },
    {
      name: "Station Approaches",
      scale: "region",
      seed: 7403,
      description: "The traffic lanes and hiding places around Tessaly.",
      markers: [
        m("Tessaly Station", 50, 48, "station"),
        m("Smugglers' Shadow", 26, 64, "site"),
        m("Picket Line", 76, 28, "danger"),
      ],
    },
    {
      name: "Tessaly Station",
      scale: "city",
      seed: 7404,
      description:
        "A mining hub turned free port. Population 40,000 and climbing.",
      markers: [
        m("Peace Talks Hall", 48, 28, "landmark", "Ambassador Sol."),
        m("Syndicate Docks", 26, 56, "danger", "Deadhand Okafor's people."),
        m("Black Market", 40, 70, "settlement"),
        m("Old AI Core", 72, 46, "site", "It hears the Signal."),
        m("Refugee Decks", 68, 78, "settlement"),
      ],
    },
  ],

  "creative-type-2-civ": [
    {
      name: "Beyond the Concord",
      scale: "galaxy",
      seed: 7501,
      description:
        "Where the Outward Path wants to go, and what the Makers left behind.",
      markers: [
        m("The Concord", 56, 54, "star"),
        m("The Chosen Star", 30, 30, "site", "The Outward Path's target."),
        m("Makers' Trail", 76, 70, "danger"),
      ],
    },
    {
      name: "The Concord System",
      scale: "system",
      seed: 7502,
      description:
        "A captured star, the swarm, the rings and a forgotten moon.",
      markers: [
        m("The Bound Star", 50, 50, "star"),
        m("Habitat Rings", 40, 58, "settlement"),
        m("The Swarm", 60, 40, "station"),
        m("The Forgotten Moon", 86, 22, "danger", "Seals failing."),
      ],
    },
    {
      name: "The Ring of Debate",
      scale: "region",
      seed: 7503,
      description:
        "The habitat ring where the three movements make their case.",
      markers: [
        m("Council of Lights", 50, 44, "landmark"),
        m("Outward Path Hall", 26, 36, "settlement"),
        m("Stillness Sanctum", 70, 62, "settlement", "Warden Cassius."),
      ],
    },
    {
      name: "The Forgotten Moon",
      scale: "city",
      seed: 7504,
      description: "Ruins older than the Concord, sealed by the founders.",
      markers: [
        m("Founders' Seals", 46, 22, "landmark"),
        m("The Makers' Hall", 50, 56, "danger", "Where the Echo wakes."),
        m("Survey Camp", 22, 70, "site"),
      ],
    },
  ],
}
