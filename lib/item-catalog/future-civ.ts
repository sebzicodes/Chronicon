// Built-in items for future-civilization dungeons. All names and text are
// original (see documentation/game-systems.md, legal section).

import type { WorldCatalog } from "./types"

export const FUTURE_CIV: WorldCatalog = {
  weapons: {
    broken: [
      [
        "Overheated Laser Pistol",
        "The emitter is scorched black.",
        "Fires once, then needs an hour to cool.",
      ],
      ["Cracked Pulse Knife", "The hum is gone; it's just a knife now."],
      ["Shorted Stun Baton", "Sparks at the handle, not the tip."],
      [
        "Glitching Smart Pistol",
        "Its targeting chip is fried.",
        "Locks on to the wrong target.",
      ],
      ["Depleted Plasma Cutter", "A tool, barely a weapon, nearly empty."],
      ["Warped Mag-Rifle", "The rails are bent.", "Shots go wide."],
    ],
    poor: [
      ["Surplus Laser Pistol", "Old police stock."],
      ["Shock Knuckles", "A knuckle-duster with a battery."],
      ["Rivet Gun", "A construction tool. Dangerous up close."],
      ["Security Baton", "Telescoping and weighted."],
      ["Cheap Pulse Carbine", "Mass-printed and flimsy."],
    ],
    standard: [
      ["Pulse Rifle", "Standard infantry issue."],
      ["Plasma Pistol", "Fires bolts of superheated gas."],
      ["Monoblade", "An edge one molecule thin."],
      ["Arc Baton", "Stuns on contact."],
    ],
    rare: [
      [
        "Smart-Seeker Rifle",
        "Its rounds have tiny fins.",
        "Shots curve around cover.",
      ],
      [
        "Mass-Driver Maul",
        "A hammer with a gravity core.",
        "Knocks targets off their feet.",
      ],
      [
        "Phase Pistol",
        "Its shots shimmer as they fly.",
        "Fires through walls.",
      ],
    ],
    legendary: [
      [
        "Lattice Cannon",
        "A long gun wrapped in cooling fins.",
        "Unravels matter at the molecular level.",
      ],
      [
        "AI-Bonded Duelist Blade",
        "A sword with a mind of its own.",
        "Moves on its own to parry.",
      ],
    ],
    mythical: [
      [
        "The Quiet Gun",
        "A weapon from the Founders' war that makes no sound.",
        "Whatever it hits stops existing.",
      ],
    ],
  },
  armor: {
    broken: [
      [
        "Cracked Vac-Suit",
        "The faceplate is taped.",
        "Holds air for a minute at most.",
      ],
      [
        "Fritzing Shield Belt",
        "Buzzes and flickers.",
        "Turns on and off at random.",
      ],
      ["Torn Synth-Mesh", "Ripped across the chest."],
      ["Scorched Exo-Glove", "One finger servo still works."],
      ["Blind Helmet", "The HUD is dead and the visor is opaque."],
      ["Burned-Out Cooling Vest", "Now it's just a vest."],
    ],
    poor: [
      ["Ballistic Synth-Mesh", "Cheap civilian body armor."],
      ["Surplus Vac-Suit", "Patched, but airtight."],
      ["Old Shield Belt", "Takes one shot, then needs a minute."],
      ["Plastisteel Helmet", "Light and scuffed."],
      ["Worker's Exo-Brace", "Supports your back when lifting."],
    ],
    standard: [
      ["Composite Body Armor", "Layered ceramic and polymer."],
      [
        "Personal Shield Emitter",
        "A belt that projects a faint blue skin.",
        "Absorbs a few shots before recharging.",
      ],
      ["Pressure Suit", "Rated for vacuum and deep water."],
      ["Combat Helmet", "Full HUD with threat tracking."],
    ],
    rare: [
      [
        "Adaptive Camo Suit",
        "Shifts color to match its surroundings.",
        "Hard to spot unless you're moving.",
      ],
      [
        "Reactive Plating",
        "Plates that ripple when touched.",
        "Hardens where it's hit.",
      ],
      [
        "Heavy Exo-Suit",
        "A walking tank.",
        "Grants great strength, but you're slow.",
      ],
    ],
    legendary: [
      [
        "Phase Armor",
        "Shimmers at the edges.",
        "The wearer can briefly slip through solid matter.",
      ],
      [
        "Nanoswarm Mantle",
        "A cloak of grey dust that clings.",
        "Repairs itself and the wearer.",
      ],
    ],
    mythical: [
      [
        "Archon Shell",
        "The last armor of the old guardian order.",
        "Nothing short of a starship's guns can hurt the wearer.",
      ],
    ],
  },
  consumables: {
    broken: [
      ["Expired Med-Gel", "Separated and grey."],
      ["Cracked Ration Cube", "Stale and powdery."],
      ["Drained Power Cell", "A sliver of charge left."],
      ["Contaminated Nutrient Paste", "Smells wrong.", "May make you sick."],
      ["Fizzled Stim", "The injector misfires half the time."],
      ["Leaking Coolant Canister", "Frosting over on one side."],
    ],
    poor: [
      ["Nutrient Paste Tube", "Tastes like nothing."],
      ["Synth-Coffee", "Not coffee. Close enough."],
      ["Med-Gel Patch", "Stick it on a cut.", "Stops light bleeding."],
      ["Half Power Cell", "Enough for a few shots."],
      ["Oxygen Candle", "Burns to make breathable air for an hour."],
    ],
    standard: [
      [
        "Med-Injector",
        "Auto-dosing healing compound.",
        "Restores a moderate amount of health.",
      ],
      ["Full Power Cell", "Powers a weapon or a tool for a day."],
      ["Ration Cubes", "A week of food in a pocket."],
      ["Oxygen Canister", "Six hours of air."],
    ],
    rare: [
      [
        "Combat Nanites",
        "A vial of silver mist.",
        "Heals over a few minutes and sharpens your reflexes.",
      ],
      [
        "Neural Boost",
        "A patch behind the ear.",
        "Think and react twice as fast for a minute.",
      ],
      ["EMP Charge", "A puck-sized disc.", "Fries the electronics in a room."],
    ],
    legendary: [
      [
        "Regen Pod Cartridge",
        "Clear gel in a pressurized tube.",
        "Regrows lost limbs.",
      ],
      [
        "Memory Shard",
        "A crystal you press to your temple.",
        "Learn one skill instantly.",
      ],
    ],
    mythical: [
      [
        "Rebirth Ampoule",
        "Gold liquid in a sealed vial.",
        "Restores the dead, if their mind was backed up.",
      ],
    ],
  },
  tools: {
    broken: [
      ["Cracked Datapad", "Half the screen works."],
      [
        "Glitched Translator",
        "Speaks in a cheerful voice.",
        "Swaps every third word for a wrong one.",
      ],
      ["Dead Drone Shell", "Rotors and no brain."],
      ["Burned-Out Multitool", "Stuck in screwdriver mode."],
      ["Corrupted Star Chart", "The stars are in the wrong places."],
      ["Flickering Holo-Projector", "Shows ghosts of old images."],
    ],
    poor: [
      ["Basic Datapad", "Messages, maps and not much else."],
      ["Hand Scanner", "Tells you what something is made of."],
      ["Hull Patch Kit", "Sealant foam and a few plates."],
      ["Tow Cable", "Thin, strong and magnetic at both ends."],
      ["Comm Bead", "An earpiece with short range."],
    ],
    standard: [
      [
        "Universal Translator",
        "Clips to your collar.",
        "Translates most known languages.",
      ],
      ["Med-Scanner", "Diagnoses injuries and illness."],
      [
        "Hacking Spike",
        "Jam it into a port and wait.",
        "Opens most basic electronic locks.",
      ],
      [
        "Grav-Boots",
        "Heavy boots with glowing soles.",
        "Walk on any metal surface, even upside down.",
      ],
    ],
    rare: [
      [
        "Recon Drone Swarm",
        "A dozen drones the size of beetles.",
        "Maps a building in minutes.",
      ],
      [
        "Holo-Disguise",
        "A collar that projects a new face.",
        "Look like anyone you've scanned.",
      ],
      [
        "Portable Fabricator",
        "A suitcase-sized printer.",
        "Prints simple parts and tools.",
      ],
    ],
    legendary: [
      [
        "Pocket Teleporter",
        "A bracelet with a single button.",
        "Jump up to a mile, once an hour.",
      ],
      [
        "Quantum Key",
        "A cube that's colder than it should be.",
        "Breaks any encryption.",
      ],
    ],
    mythical: [
      [
        "The Fold Compass",
        "Its needle points somewhere outside space.",
        "Takes you anywhere in the galaxy, once.",
      ],
    ],
  },
  relics: {
    broken: [
      ["Cracked Memory Crystal", "The recording inside is corrupted."],
      ["Faded Holo-Portrait", "A face, flickering out."],
      ["Scrambled Data Core", "Noise where a mind used to be."],
      ["Melted Medal", "Someone's honor, warped by fire."],
      ["Dead Pet Bot", "A little robot dog that won't wake up."],
      ["Spilled Soil Vial", "It once held soil from the homeworld."],
    ],
    poor: [
      ["Paper Book", "An antique. Nobody reads these anymore."],
      ["Colony Founding Coin", "Minted for a colony that failed."],
      ["Old Credit Chip", "From a bank that collapsed."],
      ["Retired Pilot Wings", "A pin from a long-gone fleet."],
      ["Music Chip", "Songs from three centuries ago."],
    ],
    standard: [
      [
        "Fleet Commendation",
        "A ribbon and a citation.",
        "Military officers treat you with respect.",
      ],
      ["Archive Crystal", "Holds a library's worth of records."],
      ["Family Genome Record", "Proof of who your ancestors were."],
      [
        "Diplomatic Seal",
        "A stamp of office.",
        "Gets you an audience with officials.",
      ],
    ],
    rare: [
      [
        "Precursor Tablet",
        "Covered in symbols no one can read.",
        "Glows near other precursor technology.",
      ],
      ["Captain's Command Key", "A key on a chain.", "Locks out a ship's AI."],
      [
        "Ghost AI Core",
        "A copy of a dead genius.",
        "Still gives advice, whether you want it or not.",
      ],
    ],
    legendary: [
      [
        "Seed of the First Colony",
        "A seed from the first garden planted off-world.",
      ],
      [
        "The Silent Signal",
        "A recording of an alien message nobody has decoded.",
      ],
    ],
    mythical: [
      [
        "The Origin Map",
        "A star chart drawn on metal no one can identify.",
        "Charts the way to the planet humanity came from.",
      ],
    ],
  },
}
