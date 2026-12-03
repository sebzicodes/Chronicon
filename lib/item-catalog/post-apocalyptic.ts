// Built-in items for post-apocalyptic dungeons. All names and text are
// original (see documentation/game-systems.md, legal section).

import type { WorldCatalog } from "./types"

export const POST_APOCALYPTIC: WorldCatalog = {
  weapons: {
    broken: [
      [
        "Jammed Pipe Pistol",
        "Welded from plumbing and hope.",
        "Jams on every other shot.",
      ],
      ["Bent Rebar Club", "A length of rebar with a kink in the middle."],
      ["Cracked Machete", "The blade has a crack running to the spine."],
      ["Busted Slingshot", "The band has perished; it barely stretches."],
      [
        "Rust-Choked Shotgun",
        "Hasn't been cleaned since the bombs.",
        "Might blow up in your hands.",
      ],
      ["Snapped Crowbar", "Half a crowbar. Still a weapon, technically."],
    ],
    poor: [
      ["Nail Bat", "A baseball bat studded with rusty nails."],
      [
        "Zip Gun",
        "A single-shot tube and a spring.",
        "One shot, then a long reload.",
      ],
      ["Sharpened Hubcap", "Thrown like a discus, cuts like a saw."],
      ["Tire-Iron Spear", "A tire iron lashed to a broom handle."],
      ["Bike-Chain Whip", "A chain wrapped in tape at one end."],
    ],
    standard: [
      ["Hunting Rifle", "Bolt-action, scope long gone."],
      ["Pump Shotgun", "Loud, reliable and ugly."],
      ["Combat Machete", "Heavy blade, cord-wrapped grip."],
      ["Compound Bow", "Pulleys and cables; quiet and accurate."],
    ],
    rare: [
      [
        "Rail-Spike Launcher",
        "Fires railroad spikes with compressed air.",
        "Pins targets to walls.",
      ],
      [
        "Scorch Thrower",
        "A fuel tank, a hose and a pilot light.",
        "Sprays burning fuel in a short cone.",
      ],
      [
        "Old-World Service Rifle",
        "Kept in a sealed armory for forty years.",
        "Never jams; its scope still works.",
      ],
    ],
    legendary: [
      [
        "Thunderclap Cannon",
        "A shoulder-fired tube with too many warning labels.",
        "Knocks down walls.",
      ],
      [
        "The Last Sheriff's Revolver",
        "Engraved with a star and six notches.",
        "Never misses its first shot of the day.",
      ],
    ],
    mythical: [
      [
        "Sunfire Lance",
        "A pre-war targeting wand linked to a satellite that still listens.",
        "Calls down a beam of light from orbit.",
      ],
    ],
  },
  armor: {
    broken: [
      [
        "Shredded Hazmat Suit",
        "Torn at the knees and elbows.",
        "Doesn't keep anything out anymore.",
      ],
      ["Cracked Riot Helmet", "The visor is spiderwebbed."],
      ["Tire-Tread Vest", "Half the treads have fallen off."],
      ["Rusted Car-Door Shield", "Heavy, holed and flaking."],
      ["Split Gas Mask", "The rubber has perished.", "Filters nothing."],
      ["Duct-Tape Bracers", "Magazines taped around your forearms."],
    ],
    poor: [
      ["Road-Sign Breastplate", "A stop sign bent to fit a chest."],
      ["Sports Pads", "Shoulder pads from a team nobody remembers."],
      ["Scrap Shin Guards", "Sheet metal and old belts."],
      ["Patched Leather Duster", "Long, heavy and sun-cracked."],
      ["Welding Mask", "Hot, heavy, and hard to see out of."],
    ],
    standard: [
      ["Kevlar Vest", "Faded police issue."],
      ["Riot Shield", "Clear polycarbonate with a scuffed handle."],
      ["Scrap-Plate Armor", "Car panels riveted onto a work jacket."],
      [
        "Sealed Gas Mask",
        "Fresh filters and a good seal.",
        "Filters smoke and toxic air.",
      ],
    ],
    rare: [
      [
        "Lead-Lined Coat",
        "Heavy as a sack of bricks.",
        "Cuts radiation exposure by half.",
      ],
      [
        "Salvaged Exo-Frame",
        "Half a military exoskeleton, legs only.",
        "Lets you carry twice your weight.",
      ],
      [
        "Mirror-Weave Poncho",
        "Shiny on one side, sandy on the other.",
        "Hides you from heat-sensing drones.",
      ],
    ],
    legendary: [
      [
        "Bunker Warden Plate",
        "Powered armor from the last command bunker.",
        "Shrugs off bullets.",
      ],
      [
        "Ashwalker Cloak",
        "Woven from a fiber nobody can name.",
        "Lets you cross fallout zones and firestorms unharmed.",
      ],
    ],
    mythical: [
      [
        "The Prototype Shell",
        "Pre-war armor that was never meant to leave the lab.",
        "Repairs itself and adapts to every kind of hit it takes.",
      ],
    ],
  },
  consumables: {
    broken: [
      ["Bloated Can of Beans", "Swollen at both ends.", "Risky. Very risky."],
      [
        "Expired Painkillers",
        "Crumbly white pills.",
        "Barely take the edge off.",
      ],
      ["Murky Water Bottle", "Something is floating in it."],
      ["Nearly Empty Lighter", "A few sparks left."],
      ["Mouldy Jerky", "Mystery meat, now with extra mystery."],
      ["Leaking Fuel Can", "Dented and dripping."],
    ],
    poor: [
      ["Boiled Rainwater", "Safe-ish."],
      ["Rat on a Stick", "Roasted. Crunchy."],
      [
        "Homemade Bandages",
        "Torn shirts, mostly clean.",
        "Stops light bleeding.",
      ],
      ["Cactus Juice", "Bitter, but it's water."],
      ["Half-Charged Batteries", "A handful of mismatched cells."],
    ],
    standard: [
      ["Sealed Canned Food", "Still good after forty years."],
      ["Clean Water Ration", "A day's water in a sealed pouch."],
      ["Med-Kit", "Gauze, antiseptic, sutures.", "Patches up moderate wounds."],
      [
        "Iodine Tabs",
        "A blister pack of pills.",
        "Cuts radiation sickness for a day.",
      ],
    ],
    rare: [
      [
        "Combat Stim",
        "An auto-injector with a red cap.",
        "Ignore pain and move twice as fast for a few minutes.",
      ],
      ["Crate of Purified Water", "Enough for a small camp for a week."],
      [
        "Field Surgery Kit",
        "Clamps, scalpels and real anesthetic.",
        "Treats serious wounds and broken bones.",
      ],
    ],
    legendary: [
      [
        "Pre-War Nanite Shot",
        "A silver liquid that moves on its own.",
        "Heals almost any wound in minutes.",
      ],
      [
        "Seed Vault Packet",
        "Seeds bred to survive anything.",
        "Grows food even in poisoned soil.",
      ],
    ],
    mythical: [
      [
        "The Cure",
        "A single vial of the vaccine that never shipped.",
        "Cures any plague. Maybe even the world.",
      ],
    ],
  },
  tools: {
    broken: [
      ["Dead Flashlight", "Rattles when shaken."],
      [
        "Cracked Geiger Counter",
        "The needle swings wildly.",
        "Clicks at random.",
      ],
      ["Stuck Wrench", "The jaw won't move."],
      ["Torn Road Map", "Half the old highways are missing."],
      ["Leaking Canteen", "Dented and holed."],
      ["One-Eyed Binoculars", "One lens is shattered."],
    ],
    poor: [
      ["Crank Flashlight", "Wind it up for a minute of light."],
      ["Half Roll of Duct Tape", "Fixes almost anything, for a while."],
      ["Scrap Toolkit", "Mismatched tools in a lunchbox."],
      ["Hand-Drawn Map", "Marks the safe wells, probably."],
      ["Knotted Cable Rope", "Electrical cables twisted into a rope."],
    ],
    standard: [
      ["Geiger Counter", "Clicks faster near radiation."],
      ["Water Filter", "A hand pump with charcoal cartridges."],
      ["Multi-Tool", "Pliers, blades, screwdrivers, all in one."],
      ["Binoculars", "Rubber-armored and clear."],
    ],
    rare: [
      [
        "Two-Way Radio",
        "Fully working, with spare batteries.",
        "Reach anyone within ten miles.",
      ],
      [
        "Solar Generator",
        "Folding panels and a battery bank.",
        "Powers a small camp.",
      ],
      [
        "Lockbreaker Rig",
        "A cutting torch and a drill on a frame.",
        "Cuts through most safes and doors.",
      ],
    ],
    legendary: [
      [
        "Scout Drone",
        "A pre-war quadcopter that still holds a charge.",
        "Flies ahead and maps what it sees.",
      ],
      [
        "Purifier Tower Kit",
        "Every part needed to build a water tower.",
        "Cleans water for a whole settlement.",
      ],
    ],
    mythical: [
      [
        "Satellite Uplink",
        "A battered case with a dish that unfolds.",
        "Talks to the last working satellite and shows the whole wasteland in real time.",
      ],
    ],
  },
  relics: {
    broken: [
      ["Cracked Smartphone", "Won't turn on. Never will."],
      ["Melted Credit Card", "Money that meant something once."],
      ["Smashed Snow Globe", "A tiny city with no snow left."],
      ["Faded Family Photo", "Nobody you know."],
      ["Stopped Wristwatch", "Frozen at the minute the bombs fell."],
      ["Shattered Vinyl Record", "Only the label is still readable."],
    ],
    poor: [
      ["Old-World Coin", "Worthless, but shiny."],
      ["Bottle-Cap Necklace", "Strung on fishing line."],
      ["One-Armed Toy Robot", "Its eyes still light up, sometimes."],
      ["Stranger's Dog Tags", "Someone's name, someone's war."],
      ["Scorched Comic Book", "The hero's face burned out of every page."],
    ],
    standard: [
      [
        "Working Music Player",
        "Full of songs nobody's heard in decades.",
        "Lifts spirits around the campfire.",
      ],
      ["Pre-War Atlas", "Shows where the cities used to be."],
      [
        "Officer's Medal",
        "Bronze, on a faded ribbon.",
        "Old soldiers salute the one who wears it.",
      ],
      ["Sealed Time Capsule", "Buried by schoolkids before the end."],
    ],
    rare: [
      [
        "Bunker Keycard",
        "Magnetic stripe, government seal.",
        "Opens a sealed bunker somewhere in the wastes.",
      ],
      [
        "The Mayor's Ledger",
        "Leather-bound and water-stained.",
        "Proves who owns what in the ruined city.",
      ],
      [
        "Glowing Shard",
        "Warm, humming, and faintly green.",
        "Makes every geiger counter nearby scream.",
      ],
    ],
    legendary: [
      ["Launch Key", "One of two keys for a silo that still has a missile."],
      [
        "The Founders' Charter",
        "The document the first settlements signed.",
        "Settlements will follow whoever carries it.",
      ],
    ],
    mythical: [
      [
        "The Ark Codes",
        "A data card in a lead case.",
        "Coordinates and access codes to the sealed city where the old world sleeps.",
      ],
    ],
  },
}
