// Built-in items for Type II civilization dungeons (a civilization that
// harnesses its whole star). All names and text are original (see
// documentation/game-systems.md, legal section).

import type { WorldCatalog } from "./types"

export const TYPE_2_CIV: WorldCatalog = {
  weapons: {
    broken: [
      ["Dimmed Photon Lance", "The beam sputters like a dying candle."],
      ["Cracked Plasma Whip", "Its containment field leaks."],
      [
        "Unstable Graviton Pistol",
        "The core wobbles.",
        "May pull you in instead of the target.",
      ],
      [
        "Fractured Antimatter Sidearm",
        "Containment is failing.",
        "Do not drop.",
      ],
      ["Dull Nanoedge", "The nanites have gone dormant."],
      ["Burnt-Out Coronal Rifle", "Fires a weak, flickering glow."],
    ],
    poor: [
      ["Surplus Photon Pistol", "Old maintenance-crew issue."],
      ["Graviton Knuckles", "Each punch lands like a dropped crate."],
      ["Swarm-Dart Thrower", "Fires cheap drone darts."],
      ["Plasma Cutter", "A collector-repair tool."],
      ["Solar Machete", "A blade that heats in sunlight."],
    ],
    standard: [
      ["Coronal Rifle", "Fires a sliver of stellar plasma."],
      ["Graviton Pistol", "Hits like a falling wall."],
      ["Nanoedge Blade", "Its edge rebuilds itself after every cut."],
      ["Hardlight Bow", "Its string and arrows are solid light."],
    ],
    rare: [
      [
        "Flarecaller Spear",
        "Its tip burns like the star.",
        "Calls down a micro-flare from the star.",
      ],
      [
        "Entropy Pistol",
        "Cold and silent.",
        "Ages whatever it hits by centuries.",
      ],
      [
        "Swarmblade",
        "A blade of nanites that reshapes itself mid-swing.",
        "Becomes whatever weapon you need.",
      ],
    ],
    legendary: [
      [
        "Swarm Lance",
        "Draws power straight from the collector swarm.",
        "Melts mountains.",
      ],
      [
        "Mind-Linked Drone Hive",
        "A thousand drones in a case.",
        "They fight as one, guided by your thoughts.",
      ],
    ],
    mythical: [
      [
        "The Stellar Spear",
        "A weapon that focuses the star itself.",
        "Can unmake a moon.",
      ],
    ],
  },
  armor: {
    broken: [
      ["Dimmed Hardlight Shell", "Flickers in and out."],
      ["Cracked Radiation Mantle", "Lets the stellar wind through."],
      ["Unpowered Graviton Skin", "Heavy, stiff and useless."],
      ["Pitted Heat Shroud", "Scarred by a flare it barely survived."],
      ["Torn Void Suit", "Hisses quietly.", "Leaks air in vacuum."],
      ["Stuttering Phase Field", "Phases you out at the wrong moments."],
    ],
    poor: [
      ["Hardlight Buckler", "A small disc of solid light."],
      ["Old Void Suit", "Patched many times."],
      ["Thermal Weave", "Keeps out heat and cold."],
      ["Thin Swarm-Plate Vest", "Plates cut from a broken collector."],
      ["Graviton Belt", "Softens falls."],
    ],
    standard: [
      ["Hardlight Shell", "Projects armor around you."],
      ["Void Suit", "Rated for the open swarm."],
      ["Graviton Skin", "A bodysuit that cushions impacts."],
      ["Corona Shroud", "A reflective mantle.", "Lets you work near the star."],
    ],
    rare: [
      [
        "Phase Mantle",
        "A cloak that's only half here.",
        "Attacks pass through you more often than not.",
      ],
      ["Self-Assembling Plate", "Armor that crawls onto you when called."],
      [
        "Starward Armor",
        "Gold plates that drink light.",
        "Absorbs energy attacks and stores the power.",
      ],
    ],
    legendary: [
      [
        "Chromosphere Armor",
        "Forged inside the star.",
        "Walk on the star's surface for an hour.",
      ],
      [
        "Living Nanite Skin",
        "A second skin of silver.",
        "Heals the wearer and hardens against any blow.",
      ],
    ],
    mythical: [
      [
        "The Swarm Mantle",
        "Linked to every collector around the star.",
        "Turns any attack into harmless light.",
      ],
    ],
  },
  consumables: {
    broken: [
      [
        "Decayed Antimatter Cell",
        "Its readout is blinking red.",
        "Dangerous just to carry.",
      ],
      ["Spoiled Nanite Vial", "The nanites have turned on each other."],
      ["Faded Memory Draught", "Gives you someone else's half-memory."],
      ["Leaking Plasma Cartridge", "Burns the pocket you keep it in."],
      ["Flat Synthwater", "Tastes of metal."],
      ["Expired Radiation Shot", "Does almost nothing now."],
    ],
    poor: [
      ["Synthwater", "Water made from nothing."],
      ["Protein Lattice", "Food in a crystal grid."],
      ["Basic Nanite Shot", "Stops light bleeding."],
      ["Small Fusion Cell", "Enough for a day of tool use."],
      ["Radiation Shot", "Blocks stellar radiation for an hour."],
    ],
    standard: [
      [
        "Nanite Repair Vial",
        "Fixes flesh and machinery alike.",
        "Restores a moderate amount of health.",
      ],
      ["Fusion Cell", "Powers a weapon or suit for a week."],
      [
        "Hardlight Charge",
        "A disc you throw.",
        "Builds a temporary wall or bridge.",
      ],
      ["Life-Support Gel", "Keeps you alive in vacuum for an hour."],
    ],
    rare: [
      [
        "Antimatter Grenade",
        "A tiny sphere in a magnetic cage.",
        "Erases everything in a small radius.",
      ],
      [
        "Cognitive Upload",
        "A drop under the tongue.",
        "Learn any language or skill in a minute.",
      ],
      [
        "Coronal Battery",
        "Hums with stored starlight.",
        "Powers a ship for a week.",
      ],
    ],
    legendary: [
      [
        "Rebirth Nanites",
        "A vial of golden dust.",
        "Rebuilds a body from a single cell.",
      ],
      [
        "Time-Dilation Draught",
        "Tastes like nothing at all.",
        "For you, a minute lasts an hour.",
      ],
    ],
    mythical: [
      [
        "A Drop of Starcore",
        "Condensed stellar matter in an impossible bottle.",
        "Powers a city for a century, or ends one.",
      ],
    ],
  },
  tools: {
    broken: [
      ["Glitched Mind-Link", "Sends your thoughts to the wrong people."],
      ["Cracked Fabricator Wand", "Prints things slightly wrong."],
      ["Lost-Signal Swarm Beacon", "Calls for help that never comes."],
      ["Fried Neural Lace", "Gives you headaches and nothing else."],
      ["Drained Gravity Anchor", "Doesn't hold anything down."],
      ["Dead Probe", "A survey probe that never came back to life."],
    ],
    poor: [
      ["Basic Fabricator Wand", "Prints small, simple objects."],
      ["Swarm Beacon", "Calls the nearest maintenance drone."],
      ["Gravity Anchor", "Holds you in place in zero-g."],
      ["Probe Drone", "Scouts a few miles out."],
      ["Data Lens", "An eyepiece with basic overlays."],
    ],
    standard: [
      [
        "Matter Fabricator",
        "A backpack-sized printer.",
        "Prints most objects from raw mass.",
      ],
      ["Neural Lace", "A mesh under the scalp.", "Control devices by thought."],
      ["Orbital Survey Kit", "Maps a planet from orbit."],
      ["Gravity Lift", "A platform that floats wherever you point."],
    ],
    rare: [
      [
        "Local Gate Key",
        "A ring of folded metal.",
        "Opens a short-lived gate anywhere in the star system.",
      ],
      [
        "Swarm Override Code",
        "A string of glyphs on a chip.",
        "Commands any drone in the swarm.",
      ],
      [
        "Star Tuner",
        "A tuning fork that hums at the star's frequency.",
        "Adjusts the swarm's output in one sector.",
      ],
    ],
    legendary: [
      [
        "Planet-Shaper Seed",
        "A grey sphere that hums faintly.",
        "Begins terraforming a world.",
      ],
      [
        "Precognition Engine",
        "A headset full of whispering voices.",
        "Predicts events minutes ahead.",
      ],
    ],
    mythical: [
      [
        "The Architect's Key",
        "The control interface for the swarm itself.",
        "Moves planets.",
      ],
    ],
  },
  relics: {
    broken: [
      [
        "Shattered Homeworld Shard",
        "A splinter of rock from a planet that's gone.",
      ],
      ["Corrupted Ancestor Archive", "Voices that repeat the same sentence."],
      [
        "Faded First-Light Medal",
        "Given to those who saw the swarm switch on.",
      ],
      ["Dim Swarm Fragment", "A dead collector panel the size of a hand."],
      ["Melted Founder's Bust", "Nobody can tell which founder."],
      ["Scrambled Origin Song", "A recording of a hymn, mostly static."],
    ],
    poor: [
      ["First-Panel Rivet", "Supposedly from the first collector panel."],
      ["Planetbound Coin", "Money from before the swarm."],
      ["Engineer's Badge", "From the guild that built the swarm."],
      ["Archive Bead", "A short family history."],
      ["Pilgrimage Token", "Given to those who visit the star's heart."],
    ],
    standard: [
      ["Homeworld Soil Capsule", "A pinch of earth from where it all began."],
      [
        "Founders' Ring",
        "Worn by descendants of the swarm's architects.",
        "Opens old doors in the founders' halls.",
      ],
      ["Swarm Engineer's Log", "A diary of the swarm's construction."],
      ["Ancestor Archive", "Talk with a recording of your ancestors."],
    ],
    rare: [
      [
        "Precursor Lattice",
        "A structure older than the star.",
        "Shows a map of other lattices across the galaxy.",
      ],
      [
        "Council Seal",
        "A disc of black glass.",
        "Your word carries the council's weight.",
      ],
      ["Living Archive", "A mind that remembers the whole civilization."],
    ],
    legendary: [
      [
        "The First Collector",
        "The first panel ever launched.",
        "Pilgrims cross the system to see it.",
      ],
      [
        "Echo of the Makers",
        "A message from whoever built the precursor lattices.",
      ],
    ],
    mythical: [
      [
        "The Heart of the Star",
        "A fragment of the star's will.",
        "Some say the star listens to whoever holds it.",
      ],
    ],
  },
}
