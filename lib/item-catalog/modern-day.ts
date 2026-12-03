// Built-in items for modern-day dungeons. All names and text are original
// (see documentation/game-systems.md, legal section).

import type { WorldCatalog } from "./types"

export const MODERN_DAY: WorldCatalog = {
  weapons: {
    broken: [
      ["Jammed Pistol", "The slide is stuck halfway back."],
      ["Bent Baseball Bat", "Aluminum, folded at the sweet spot."],
      ["Snapped Pocketknife", "The blade won't lock."],
      ["Empty Pepper Spray", "One sad hiss left."],
      ["Cracked Hockey Stick", "Taped twice, cracked three times."],
      ["Broken Taser", "Clicks and sparks.", "Won't fire its darts."],
    ],
    poor: [
      ["Kitchen Knife", "Sharp enough, if you're desperate."],
      ["Tire Iron", "From the trunk of a car."],
      ["Starter Pistol", "Loud.", "That's all it does."],
      ["Cheap Crossbow", "Bought online, assembled badly."],
      ["Golf Club", "A seven iron with a bent shaft."],
    ],
    standard: [
      ["Service Pistol", "A reliable nine-millimeter."],
      ["Pump-Action Shotgun", "The classic home-defense gun."],
      ["Combat Knife", "Black blade, serrated spine."],
      ["Stun Gun", "Fires darts that drop a person for a few seconds."],
    ],
    rare: [
      [
        "Suppressed Sniper Rifle",
        "Matte black, built for one job.",
        "Nearly silent at long range.",
      ],
      [
        "Custom Carbine",
        "Built for one owner, tuned by hand.",
        "Rarely misses.",
      ],
      [
        "Ceramic Knife",
        "White, light and razor-sharp.",
        "Invisible to metal detectors.",
      ],
    ],
    legendary: [
      [
        "The Collector's Katana",
        "Centuries old and still razor-sharp.",
        "Cuts through car doors.",
      ],
      [
        "Railgun Prototype",
        "Stolen from a defense lab.",
        "Pierces anything, but takes a minute to charge.",
      ],
    ],
    mythical: [
      [
        "Project Halcyon",
        "A classified directed-energy pistol.",
        "Shuts down every electronic device in a city block.",
      ],
    ],
  },
  armor: {
    broken: [
      ["Torn Hoodie", "Thin cotton, ripped at the shoulder."],
      ["Cracked Bike Helmet", "It did its job once already."],
      [
        "Expired Body Armor",
        "Ten years past its date.",
        "Stops very little now.",
      ],
      ["Split Motorcycle Jacket", "Ripped down the back in a slide."],
      ["Shattered Riot Visor", "Taped back onto a helmet."],
      ["Ripped Work Gloves", "Three fingers poke through."],
    ],
    poor: [
      ["Leather Jacket", "Thick, worn, and stylish."],
      ["Hard Hat", "Construction-site yellow."],
      ["Shin Guards", "From a youth soccer league."],
      ["Heavy Winter Coat", "Down-filled and padded."],
      ["Paintball Mask", "Protects your face from small things."],
    ],
    standard: [
      ["Concealed Body Armor", "Thin enough to wear under a shirt."],
      ["Tactical Helmet", "Rail-mounted, ballistic-rated."],
      ["Riot Shield", "Clear, curved and heavy."],
      ["Motorcycle Leathers", "Armored at the joints."],
    ],
    rare: [
      [
        "Ballistic Trench Coat",
        "Looks like a coat; it isn't.",
        "Stops pistol rounds.",
      ],
      ["Military Plate Carrier", "Front and back ceramic plates."],
      [
        "Firefighter's Turnout Gear",
        "Heavy, reflective and fireproof.",
        "Walk through a burning building.",
      ],
    ],
    legendary: [
      [
        "Graphene Weave Suit",
        "Thin as cloth, black as oil.",
        "Stops rifle rounds.",
      ],
      [
        "Prototype Blast Suit",
        "Bomb-disposal armor from a private lab.",
        "Survive an explosion at point-blank range.",
      ],
    ],
    mythical: [
      [
        "The Ghost Suit",
        "Adaptive camouflage that bends light.",
        "While you stand still, you're nearly invisible.",
      ],
    ],
  },
  consumables: {
    broken: [
      ["Expired Energy Drink", "Flat, warm and six months out of date."],
      ["Crushed Granola Bar", "Mostly crumbs."],
      ["Flat Soda", "Opened yesterday."],
      ["Half-Used Bandage Roll", "Not quite enough."],
      ["Cold Leftover Fries", "Limp."],
      [
        "Old Cough Syrup",
        "Thick and sticky.",
        "Makes you drowsy, cures nothing.",
      ],
    ],
    poor: [
      ["Gas Station Sandwich", "Questionable, but filling."],
      ["Aspirin", "Takes the edge off a headache."],
      ["Instant Coffee", "Keeps you awake. Barely."],
      ["Bottled Water", "One liter."],
      ["Lighter Fluid", "Starts a fire fast."],
    ],
    standard: [
      [
        "First-Aid Kit",
        "Bandages, antiseptic and painkillers.",
        "Patches up moderate wounds.",
      ],
      ["Energy Bar Pack", "Enough to keep going for a day."],
      [
        "Adrenaline Auto-Injector",
        "A spring-loaded pen.",
        "Pulls someone out of shock.",
      ],
      ["Smoke Grenade", "Thick white smoke for a minute."],
    ],
    rare: [
      [
        "Military Trauma Kit",
        "Tourniquets, clotting gauze and chest seals.",
        "Keeps someone alive through serious wounds.",
      ],
      [
        "Experimental Focus Pills",
        "Unlabeled blue capsules.",
        "Perfect concentration for a few hours; a vicious headache after.",
      ],
      [
        "Flashbang Pack",
        "Three stun grenades.",
        "Blinds and deafens everyone in a room for a few seconds.",
      ],
    ],
    legendary: [
      [
        "Regeneration Serum",
        "Black-market, from a lab that doesn't exist.",
        "Heals any wound overnight.",
      ],
      [
        "Truth Serum",
        "Clear, tasteless, and illegal everywhere.",
        "Whoever drinks it can't lie for an hour.",
      ],
    ],
    mythical: [
      [
        "Compound Zero",
        "A single vial that everyone wants.",
        "One dose and you don't age for a year.",
      ],
    ],
  },
  tools: {
    broken: [
      ["Cracked Phone", "No service, five percent battery."],
      ["Dead Laptop", "Won't charge."],
      ["Dried-Out Pen", "Scratches more than it writes."],
      ["Bent Lockpick", "From a cheap hobby kit."],
      ["Broken Flashlight", "Flickers if you hit it."],
      ["Tangled Earbuds", "One side works."],
    ],
    poor: [
      ["Burner Phone", "Prepaid, untraceable, ten minutes of credit."],
      ["Cheap Toolbox", "Screwdrivers that strip screws."],
      ["Paper Road Map", "Folded wrong, forever."],
      ["Roll of Duct Tape", "Fixes anything, temporarily."],
      ["Disposable Camera", "Twenty-seven shots."],
    ],
    standard: [
      ["Smartphone", "Charged, connected and full of apps."],
      ["Lockpick Set", "A professional kit in a zip case."],
      ["Laptop", "Fast enough for anything legal."],
      ["Night-Vision Monocular", "Green-tinted sight in the dark."],
    ],
    rare: [
      [
        "Signal Jammer",
        "A box with too many antennas.",
        "Kills phones and radios within a block.",
      ],
      [
        "Forensics Kit",
        "Powders, swabs and a UV light.",
        "Lift prints and DNA anywhere.",
      ],
      [
        "Hacking Rig",
        "A modded laptop with custom software.",
        "Breaks into most networks.",
      ],
    ],
    legendary: [
      [
        "Master Keycard",
        "Blank white, no name on it.",
        "Opens any electronic lock in the city.",
      ],
      [
        "Satellite Phone",
        "With a number to someone powerful saved in it.",
        "One call gets you an extraction.",
      ],
    ],
    mythical: [
      [
        "The Backdoor Drive",
        "An unmarked flash drive.",
        "Root access to every system on the planet, for one hour.",
      ],
    ],
  },
  relics: {
    broken: [
      ["Scratched Wedding Ring", "The inscription has worn away."],
      ["Torn Concert Ticket", "From a show twenty years ago."],
      ["Faded Polaroid", "Two people on a beach, smiling."],
      ["Broken Locket", "The hinge snapped; one photo's missing."],
      ["Cracked Trophy", "Third place, regional finals."],
      ["Water-Damaged Diary", "The ink has run on every page."],
    ],
    poor: [
      ["Lucky Coin", "Heads on both sides."],
      ["Signed Baseball", "Almost certainly forged."],
      ["Friendship Bracelet", "Faded thread, tied tight."],
      ["Old Dog Tag", "Belonged to a grandfather."],
      ["Grandma's Rosary", "Smooth from years of use."],
    ],
    standard: [
      [
        "Police Badge",
        "Real, and not yours.",
        "Opens some doors, closes others.",
      ],
      ["Heirloom Pocket Watch", "Still keeps perfect time."],
      [
        "Press Pass",
        "Laminated, with a lanyard.",
        "Gets you into events and crime scenes.",
      ],
      ["Antique City Map", "Shows streets that no longer exist."],
    ],
    rare: [
      [
        "Crime Boss's Ledger",
        "Names, numbers and dates.",
        "Leverage over half the city.",
      ],
      [
        "Museum-Grade Gemstone",
        "A blue stone the size of a walnut.",
        "Worth a fortune. Someone is looking for it.",
      ],
      ["Unreleased Master Tape", "The last recording of a famous singer."],
    ],
    legendary: [
      [
        "The Founder's Letter",
        "Yellowed paper in a sealed envelope.",
        "Proof the city was built on a lie.",
      ],
      [
        "Stone Idol",
        "A small carved figure from a dig nobody talks about.",
        "Strange things happen around it at night.",
      ],
    ],
    mythical: [
      [
        "The Lost Painting",
        "A masterpiece thought burned a century ago.",
        "Whoever owns it can buy a country.",
      ],
    ],
  },
}
