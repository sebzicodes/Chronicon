// Built-in items for medieval dungeons. All names and text are original
// (see documentation/game-systems.md, legal section).

import type { WorldCatalog } from "./types"

export const MEDIEVAL: WorldCatalog = {
  weapons: {
    broken: [
      [
        "Snapped Shortsword",
        "Half a blade on a wobbling hilt.",
        "Breaks for good on the next hard blow.",
      ],
      ["Splintered Club", "A cudgel split down the grain."],
      ["Rusted Dagger", "Pitted, dull and stained orange to the hilt."],
      [
        "Warped Hunting Bow",
        "The limbs have twisted with damp.",
        "Arrows drift badly off target.",
      ],
      ["Cracked Spear", "The shaft is cracked a hand's width below the head."],
      ["Notched Hand Axe", "Chipped so deep it tears rather than cuts."],
    ],
    poor: [
      ["Farmhand's Pitchfork", "Three bent tines on an ash pole."],
      ["Iron Cudgel", "Heavy, crude and badly balanced."],
      ["Bent Short Bow", "Pulls to the left, but it shoots."],
      ["Militia Spear", "Mass-forged, with a soft iron head."],
      ["Butcher's Cleaver", "Meant for meat, not mail."],
    ],
    standard: [
      ["Longsword", "Straight, double-edged and well balanced."],
      [
        "Hunting Bow",
        "Yew stave, waxed string, a quiver of goose-feather arrows.",
      ],
      ["War Hammer", "A steel head built to crush plate."],
      [
        "Crossbow",
        "Slow to wind, hits hard.",
        "Takes a moment to reload between shots.",
      ],
    ],
    rare: [
      [
        "Duskforged Blade",
        "Black steel folded at twilight.",
        "Its edge never dulls.",
      ],
      [
        "Thornbark Longbow",
        "Living wood that still puts out leaves in spring.",
        "Arrows fly twice as far.",
      ],
      [
        "Gravewarden's Flail",
        "Its iron head is etched with funeral prayers.",
        "Deals extra harm to the restless dead.",
      ],
    ],
    legendary: [
      [
        "Emberheart Greatsword",
        "Its fuller glows like a forge's coals.",
        "Sets its edge alight at will; burns whatever it strikes.",
      ],
      [
        "Stormcaller Spear",
        "Copper-banded and always faintly humming.",
        "Once a day, calls down lightning where it points.",
      ],
    ],
    mythical: [
      [
        "Oathkeeper, the First Sword",
        "Forged before the kingdoms had names.",
        "No mortal shield or armor can block it. Whoever breaks an oath while holding it loses it forever.",
      ],
    ],
  },
  armor: {
    broken: [
      ["Moth-Eaten Gambeson", "More holes than padding."],
      [
        "Dented Helm",
        "Caved in on one side.",
        "Rings in your ears when struck.",
      ],
      ["Torn Leather Jerkin", "Split at both seams."],
      ["Cracked Buckler", "A small round shield with a split down the middle."],
      ["Rusted Mail Shirt", "Links fall out every time you move."],
      ["Split Wooden Shield", "Held together by a single strap."],
    ],
    poor: [
      ["Padded Coif", "A quilted cloth hood."],
      ["Patched Leather Armor", "Stiff, mismatched and smelly."],
      ["Wicker Shield", "Woven willow over a wooden frame."],
      ["Boiled Leather Bracers", "Hard enough to turn a glancing cut."],
      [
        "Scavenged Breastplate",
        "Taken from a battlefield. It fits no one well.",
      ],
    ],
    standard: [
      ["Chain Mail", "A full shirt and hood of riveted rings."],
      ["Kite Shield", "Tall, painted, and iron-rimmed."],
      ["Scale Hauberk", "Overlapping steel scales on a leather coat."],
      ["Steel Half-Helm", "A sturdy cap with a nose guard."],
    ],
    rare: [
      [
        "Riverglass Plate",
        "Pale armor that ripples like water in the light.",
        "Weighs half what it should and never rusts.",
      ],
      [
        "Wardweave Cloak",
        "A grey cloak stitched with silver thread.",
        "Arrows and bolts aimed at you veer off more often than not.",
      ],
      [
        "Wyrmscale Shield",
        "Faced with a single enormous scale.",
        "Shrugs off fire.",
      ],
    ],
    legendary: [
      [
        "Aegis of the Dawn Order",
        "Gold-chased plate of a vanished knighthood.",
        "Glows when danger nears; the wearer can't be taken by surprise.",
      ],
      [
        "Mantle of the Hollow King",
        "A cloak of shadow that drinks the light.",
        "The wearer can step into any shadow and vanish for a heartbeat.",
      ],
    ],
    mythical: [
      [
        "Starfall Plate",
        "Forged from a fallen star by a smith who went blind finishing it.",
        "No mortal weapon can pierce it.",
      ],
    ],
  },
  consumables: {
    broken: [
      [
        "Spoiled Rations",
        "Green at the edges.",
        "Eat at your own risk: may cause sickness.",
      ],
      [
        "Cloudy Healing Draught",
        "Something has settled at the bottom.",
        "Heals a little, if it doesn't turn your stomach.",
      ],
      ["Wet Torch", "Soaked through.", "Smoulders and barely lights."],
      ["Moldy Bread", "A heel of bread gone furry."],
      [
        "Cracked Oil Flask",
        "Leaking down the side.",
        "Loses half its oil before you can use it.",
      ],
      ["Flat Ale", "A skin of ale that went sour days ago."],
    ],
    poor: [
      ["Hardtack", "Biscuits you could build a wall with."],
      ["Tallow Candles", "Smoky, smelly, and short-lived."],
      [
        "Herbal Poultice",
        "Crushed leaves wrapped in cloth.",
        "Stops light bleeding.",
      ],
      ["Watered Wine", "More water than wine."],
      ["Bundle of Kindling", "Dry twigs for one good fire."],
    ],
    standard: [
      [
        "Healing Draught",
        "A red tonic that tastes of iron and honey.",
        "Restores a moderate amount of health.",
      ],
      ["Trail Rations", "Dried meat, nuts and fruit for a week on the road."],
      ["Antidote Vial", "Bitter and clear.", "Cures common poisons."],
      [
        "Flask of Lamp Oil",
        "Clean-burning oil.",
        "Can be thrown to spread burning oil.",
      ],
    ],
    rare: [
      [
        "Phoenix-Ash Tonic",
        "Warm to the touch, flecked with gold.",
        "Restores most of your health and heals burns.",
      ],
      ["Elixir of Night Eyes", "Black as ink.", "See in darkness for an hour."],
      [
        "Draught of the Giant",
        "Thick, earthy and enormous.",
        "Doubles your strength for an hour.",
      ],
    ],
    legendary: [
      [
        "Moonwell Tears",
        "Silver water drawn under a full moon.",
        "Cures any disease or curse.",
      ],
      [
        "Elixir of the Long Breath",
        "Tastes of sea salt.",
        "Breathe water, or go without air, for a full day.",
      ],
    ],
    mythical: [
      [
        "Ambrosia of the First Feast",
        "A golden morsel from a table the gods left behind.",
        "Brings a fallen ally back to life if given within an hour of death.",
      ],
    ],
  },
  tools: {
    broken: [
      ["Snapped Lockpick", "The tip is still in the last lock it tried."],
      [
        "Frayed Rope",
        "Coming apart in three places.",
        "Won't hold a grown adult.",
      ],
      ["Leaking Waterskin", "Empties itself by midday."],
      ["Worn-Out Whetstone", "Ground hollow in the middle."],
      [
        "Cracked Lantern",
        "The glass is gone on one side.",
        "Blows out in any wind.",
      ],
      ["Rusty Shovel", "The blade is loose on the handle."],
    ],
    poor: [
      ["Damp Tinderbox", "Flint, steel and tinder that takes a while."],
      ["Hemp Rope", "Thirty feet of scratchy rope."],
      ["Bent Grappling Hook", "One of its three prongs is useless."],
      ["Crude Map", "Hand-drawn, roughly right."],
      ["Mallet and Pitons", "For climbing, slowly and loudly."],
    ],
    standard: [
      ["Lockpick Roll", "Picks and tension wrenches in an oiled leather roll."],
      ["Spyglass", "Brass, collapsible, and clear."],
      ["Climber's Kit", "Rope, harness, spikes and hook."],
      [
        "Healer's Satchel",
        "Bandages, splints and salves.",
        "Stabilizes the dying without magic.",
      ],
    ],
    rare: [
      [
        "Wayfinder's Compass",
        "Its needle is a sliver of bone.",
        "Points toward whatever the holder most needs to find.",
      ],
      [
        "Bottomless Satchel",
        "Plain leather, oddly deep.",
        "Holds as much as a wagon and weighs as much as a satchel.",
      ],
      [
        "Truthlight Lantern",
        "Burns with a cold white flame.",
        "Its light reveals invisible things and illusions.",
      ],
    ],
    legendary: [
      [
        "Rope of the Endless Climb",
        "Silk rope that moves when no one's looking.",
        "Ties itself, lengthens to any height and coils on command.",
      ],
      [
        "Mapmaker's Quill",
        "A raven feather with a silver nib.",
        "Draws a true map of anywhere you've walked.",
      ],
    ],
    mythical: [
      [
        "Key of All Doors",
        "A plain iron key that's always warm.",
        "Opens any lock, gate or seal, even those that exist only in dreams.",
      ],
    ],
  },
  relics: {
    broken: [
      ["Shattered Holy Symbol", "Only half the sign is left."],
      ["Faded Prayer Beads", "The string has rotted; half the beads are gone."],
      ["Headless Saint's Statuette", "Nobody remembers which saint."],
      [
        "Cracked Scrying Stone",
        "A crystal ball split clean through.",
        "Shows only drifting fog.",
      ],
      ["Burnt Spellbook", "The pages are charred and unreadable."],
      ["Tarnished Signet Ring", "The crest has been scratched out."],
    ],
    poor: [
      [
        "Rabbit's-Foot Charm",
        "Not very lucky for the rabbit.",
        "Probably does nothing.",
      ],
      ["Dead Gambler's Dice", "Bone dice that always seem to roll low."],
      ["Tin Pilgrim's Badge", "Proof of a pilgrimage to a shrine long gone."],
      [
        "Woven Hair Charm",
        "Braided by someone who loved the wearer.",
        "Some say it keeps nightmares away.",
      ],
      ["Empty Reliquary", "A gilded box that once held something holy."],
    ],
    standard: [
      [
        "Blessed Silver Amulet",
        "Stamped with a sunburst.",
        "The undead hesitate to touch the wearer.",
      ],
      [
        "Runestone of Warding",
        "A palm-sized stone carved with old runes.",
        "Grows warm near hidden traps.",
      ],
      [
        "Saint's Finger Bone",
        "Wrapped in red silk.",
        "Calms frightened animals.",
      ],
      [
        "Ring of the Night Watch",
        "Worn by the city's sworn guards.",
        "Opens the city gates after dark.",
      ],
    ],
    rare: [
      [
        "Crown of Whispers",
        "A thin circlet of tarnished silver.",
        "Lets you hear the passing thoughts of those nearby.",
      ],
      [
        "Hourglass of the Patient Monk",
        "The sand inside falls upward.",
        "Once a day, slows time for a few breaths.",
      ],
      [
        "Heart of the Old Forest",
        "A seed the size of a fist.",
        "Planted, it grows a grove overnight.",
      ],
    ],
    legendary: [
      [
        "Chalice of Mending",
        "Plain pewter, never tarnished.",
        "Water poured from it heals any wound.",
      ],
      [
        "Eye of the Drowned God",
        "A pearl as big as an eye, always wet.",
        "See anywhere a body of water touches.",
      ],
    ],
    mythical: [
      [
        "The Worldseed",
        "A seed from the tree that holds up the sky.",
        "Planted, it begins a new world.",
      ],
    ],
  },
}
