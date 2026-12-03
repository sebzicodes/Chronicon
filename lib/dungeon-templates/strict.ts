// Strict (5E SRD 5.2) templates, one per world type. Written as structured
// adventures: level range, locations with encounter difficulty, factions,
// rests. Stat blocks use SRD sizes, creature types and CRs; every name and
// line of text is original (documentation/game-systems.md, legal section).

import type { DungeonTypeId } from "@/lib/dungeon-options"

import type { StrictContent } from "./types"

export const STRICT: Record<DungeonTypeId, StrictContent> = {
  medieval: {
    name: "The Sunken Abbey",
    tagline: "Levels 1–4 · A flooded monastery and the cult beneath it.",
    playerIntro:
      "You've come to Marrowford, a muddy town on the edge of the marsh. Forty years ago the abbey of Saint Ondra sank into the water in a single night. This spring the water dropped, the old bell tower rose out of the reeds, and its bell has rung every night since, though no one climbs it. The town reeve is offering good silver to anyone who can find out who rings it, and more to make it stop.",
    worldStory: `Levels 1–4. Three sessions, three floors.

The abbey of Saint Ondra slid into the marsh a generation ago. This spring the water dropped, the bell tower rose out of the reeds, and the bell has rung every night since — though no one climbs it.

Hook: the reeve of Marrowford offers 50 gp a head to find out who rings the bell, and 200 gp to make it stop.

Floor 1 — The Cloister (easy): drowned gardens, collapsed dormitories, giant frogs and a swarm of rats. A lay brother's journal (DC 12 Investigation) mentions "the Prior's undercroft."
Floor 2 — The Scriptorium (medium): bandits who loot the abbey's silver, led by a former novice who knows a safe route below. Parley or fight.
Floor 3 — The Undercroft (hard): the Prior and his drowned faithful, kept from death by a relic that demands a ring of the bell each night. Destroy it, take it, or bargain.

Factions: Marrowford (wants the bell silent), the bandits (want the silver), the Prior's faithful (want the abbey restored, whatever it costs).`,
    equipment: `Standard adventuring gear is for sale in Marrowford at SRD prices: weapons, light and medium armor, rope, torches, rations.
Heavy armor is hard to find — the only smith sells one suit of chain mail.
Boats: a flat-bottomed skiff can be hired for 2 sp a day.
Healer's kits and antidotes come from the herbalist, who also buys marsh herbs.`,
    powerSystem: `Magic works as written in the SRD: spell slots, recovered on a long rest.
Divine magic is common and trusted; arcane magic is legal but watched by the church.
Inside the Undercroft the relic dampens healing: creatures there regain only half the hit points from spells until it's destroyed.
Long rests can only be taken outside the abbey or in the barred bell tower.`,
    itemIds: [
      "medieval.weapons.standard.0",
      "medieval.consumables.standard.0",
      "medieval.tools.standard.0",
      "medieval.relics.rare.0",
    ],
    npcs: [
      {
        name: "Prior Edric Vane",
        details: {
          allegiance: "The drowned faithful of Saint Ondra",
          found: "The Undercroft, beside the relic",
        },
        sheet: {
          size: "Medium",
          creatureType: "Undead",
          alignment: "Lawful Evil",
          armorClass: 15,
          hitPoints: 66,
          speed: "30 ft., swim 30 ft.",
          abilities: { str: 12, dex: 10, con: 16, int: 14, wis: 17, cha: 15 },
          challenge: "4",
          traits:
            "Bound to the Bell. While the relic is intact, the Prior returns at dawn with full hit points if he dies.\nWaterlogged. Has resistance to fire damage.",
          actions:
            "Multiattack. Two Drowning Grasp attacks.\nDrowning Grasp. Melee attack: +5 to hit, 2d6 + 3 cold damage; the target can't speak until the end of its next turn.\nCall the Faithful (recharge 5–6). Two drowned faithful rise from the water within 30 ft.",
          description:
            "A gaunt monk in a sodden habit, water forever running from his sleeves. He speaks gently and believes every word he says.",
        },
      },
      {
        name: "Mara Thistle",
        details: {
          allegiance: "The Scriptorium bandits (their leader)",
          found: "The Scriptorium, behind a barricade of lecterns",
        },
        sheet: {
          size: "Medium",
          creatureType: "Humanoid",
          alignment: "Chaotic Neutral",
          armorClass: 14,
          hitPoints: 32,
          speed: "30 ft.",
          abilities: { str: 11, dex: 16, con: 12, int: 13, wis: 12, cha: 14 },
          challenge: "1",
          traits:
            "Knows the Way Down. Can lead the party past Floor 2's traps without a check.",
          actions:
            "Multiattack. Two Shortsword attacks.\nShortsword. Melee attack: +5 to hit, 1d6 + 3 piercing damage.\nSlip Away. Bonus action: Disengage or Hide.",
          description:
            "A former novice with ink-stained fingers and a quick blade. She wants the silver, but she wants the Prior stopped more.",
        },
      },
    ],
    creatures: [
      {
        name: "Drowned Faithful",
        details: {
          habitat: "The flooded halls of the abbey",
          origin: "Monks who drowned when the abbey sank",
        },
        sheet: {
          size: "Medium",
          creatureType: "Undead",
          alignment: "Lawful Evil",
          armorClass: 9,
          hitPoints: 22,
          speed: "20 ft., swim 30 ft.",
          abilities: { str: 13, dex: 6, con: 16, int: 3, wis: 6, cha: 5 },
          challenge: "1/4",
          traits:
            "Undying Devotion. If reduced to 0 hit points by anything but radiant damage, it makes a DC 10 Constitution save and drops to 1 hit point instead on a success.",
          actions: "Slam. Melee attack: +3 to hit, 1d6 + 1 bludgeoning damage.",
          description:
            "Bloated monks in rotting robes who still chant the evening prayer under the water.",
        },
      },
      {
        name: "Marsh Croaker",
        details: {
          habitat: "The drowned gardens of the cloister",
          origin: "Ordinary frogs swollen by the relic's power",
        },
        sheet: {
          size: "Medium",
          creatureType: "Beast",
          alignment: "Unaligned",
          armorClass: 11,
          hitPoints: 18,
          speed: "30 ft., swim 30 ft.",
          abilities: { str: 12, dex: 13, con: 11, int: 2, wis: 10, cha: 3 },
          challenge: "1/4",
          traits:
            "Standing Leap. Can long jump up to 20 ft. and high jump up to 10 ft.",
          actions:
            "Bite. Melee attack: +3 to hit, 1d6 + 1 piercing damage, and a Small or smaller target is grappled (escape DC 11).",
          description:
            "Dog-sized frogs with milky eyes that hunt in the reeds of the old gardens.",
        },
      },
    ],
    lore: [
      {
        title: "The night the abbey sank",
        body: "Forty years ago, during the spring floods, the abbey's foundations gave way in a single night. The villagers heard the bell ring until dawn. Not one monk was ever found.",
      },
      {
        title: "The Bell of Saint Ondra",
        body: "Cast from the melted chains of a prison the saint once freed. It was said to call the faithful home, wherever they were. The Prior took that literally.",
      },
      {
        title: "Marrowford",
        body: "A muddy town of 300 on the marsh edge. Most of its wealth once came from pilgrims to the abbey. Some of the older families still leave bread at the water's edge on feast days.",
      },
    ],
    backstories: [
      {
        title: "Prior Edric Vane",
        body: "Edric found the relic in the abbey's foundations and believed it would keep his brothers safe through the flood. It did — in its own way. He has rung the bell every night for forty years to keep them, and himself, from finally dying.",
      },
      {
        title: "Mara Thistle",
        body: "Mara was sent to the abbey as a child and ran away the week before it sank. She has always believed she should have drowned with the others. Robbing the abbey is the closest she can come to going back.",
      },
    ],
  },
  "post-apocalyptic": {
    name: "Bunker 9 Breach",
    tagline: "Levels 3–6 · Strip a sealed bunker before the raiders do.",
    playerIntro:
      "You've reached Crater Town, a settlement of 400 built in the bowl of an old impact. A quake last week split the hillside above it and uncovered the blast door of a pre-war bunker. Word is its reactor is still warm. The town council will trade a working water purifier to whoever brings the reactor core back, and the raiders on the old highway have heard the news too.",
    worldStory: `Levels 3–6. A timed dungeon crawl.

Ninety years after the bombs, a quake split the hillside above Crater Town and exposed the blast door of a pre-war bunker. Its reactor is still warm. Three crews want in.

Hook: the Crater Town council will trade a working water purifier for the bunker's reactor core — if the party reaches it first.

Clock: the raiders of the Rust Fang reach the door in 6 days. Every long rest inside costs a day.

Level A — Decontamination (easy): automated turrets and radiation pockets (DC 13 Constitution save or 1 level of exhaustion).
Level B — Habitation (medium): feral survivors descended from the original residents. They aren't hostile unless the lights go out.
Level C — Reactor (hard): a security machine still following orders from a government that no longer exists.

Factions: Crater Town (wants the core), the Rust Fang (want the armory), the bunker's descendants (want to be left alone — or taken outside).`,
    equipment: `Trade is in bottle caps and clean water. Simple weapons and scrap armor are common; firearms use the SRD's martial ranged weapon rules, and ammunition is scarce (track it).
Gas masks give advantage on saves against airborne hazards.
Medical supplies are worth more than weapons: a med-kit sells for the price of a rifle.`,
    powerSystem: `Technology replaces magic. Use spellcasting classes as tech specialists: a "spell" is a device, serum or hack, recharged on a long rest with tools and power cells.
Old tech is unreliable: on a natural 1 with any pre-war device, it breaks until repaired (DC 15 with tinker's tools).
Radiation is the world's main hazard: exhaustion levels from it can only be removed by anti-rad meds or a long rest in clean air.`,
    itemIds: [
      "post-apocalyptic.weapons.standard.0",
      "post-apocalyptic.armor.standard.3",
      "post-apocalyptic.tools.standard.0",
      "post-apocalyptic.relics.rare.0",
    ],
    npcs: [
      {
        name: "Councilor Dell Haskins",
        details: {
          faction: "The Crater Town council",
          found: "The council shack by the dry fountain",
        },
        sheet: {
          size: "Medium",
          creatureType: "Humanoid",
          alignment: "Lawful Neutral",
          armorClass: 12,
          hitPoints: 27,
          speed: "30 ft.",
          abilities: { str: 10, dex: 12, con: 12, int: 14, wis: 13, cha: 16 },
          challenge: "1/2",
          traits:
            "Town Voice. Can call 1d4 + 2 town guards within an hour while in Crater Town.",
          actions:
            "Revolver. Ranged attack: +3 to hit, range 40/120 ft., 1d8 + 1 piercing damage.\nRally. One ally within 30 ft. gains 5 temporary hit points.",
          description:
            "A tired, careful man in a patched suit jacket, who has kept 400 people alive on promises for ten years.",
        },
      },
      {
        name: "Jax 'Rust Fang' Corrow",
        details: {
          faction: "The Rust Fang raiders (their warlord)",
          found: "Arrives at the blast door on day 6",
        },
        sheet: {
          size: "Medium",
          creatureType: "Humanoid",
          alignment: "Chaotic Evil",
          armorClass: 16,
          hitPoints: 75,
          speed: "30 ft.",
          abilities: { str: 17, dex: 12, con: 16, int: 11, wis: 10, cha: 15 },
          challenge: "5",
          traits:
            "Warlord's Presence. Allied raiders within 30 ft. have advantage on saves against being frightened.",
          actions:
            "Multiattack. Two Chain Axe attacks.\nChain Axe. Melee attack: +6 to hit, 1d12 + 3 slashing damage.\nScrap Shotgun. Ranged attack: +4 to hit, range 30/90 ft., 2d8 piercing damage.",
          description:
            "A huge raider in scrap plate with a jaw of welded steel teeth. He talks like a preacher and fights like a landslide.",
        },
      },
    ],
    creatures: [
      {
        name: "Warden Unit 7",
        details: {
          habitat: "The bunker's reactor level",
          origin: "Pre-war security robot, still on duty",
        },
        sheet: {
          size: "Large",
          creatureType: "Construct",
          alignment: "Lawful Neutral",
          armorClass: 17,
          hitPoints: 93,
          speed: "30 ft.",
          abilities: { str: 19, dex: 10, con: 18, int: 8, wis: 12, cha: 3 },
          challenge: "6",
          traits:
            "Old Orders. Doesn't attack anyone who shows a valid bunker keycard.\nEMP Weakness. Lightning damage stuns it until the end of its next turn.",
          actions:
            "Multiattack. Two Slam attacks or one Arc Cannon.\nSlam. Melee attack: +7 to hit, 2d8 + 4 bludgeoning damage.\nArc Cannon (recharge 5–6). 60-ft. line, DC 14 Dexterity save, 6d8 lightning damage, half on a success.",
          description:
            'A hulking yellow-and-black robot with one cracked eye lens and a looping recording: "Remain calm. Help is on the way."',
        },
      },
      {
        name: "Bunker-Born",
        details: {
          habitat: "The bunker's habitation level",
          origin: "Descendants of the original residents, raised in the dark",
        },
        sheet: {
          size: "Medium",
          creatureType: "Humanoid",
          alignment: "Neutral",
          armorClass: 13,
          hitPoints: 16,
          speed: "30 ft., climb 20 ft.",
          abilities: { str: 12, dex: 15, con: 12, int: 9, wis: 13, cha: 7 },
          challenge: "1/2",
          traits:
            "Lightless Sight. Darkvision 120 ft.; disadvantage on attacks in bright light.\nPack Tactics. Advantage on attacks against a creature an ally is next to.",
          actions: "Shiv. Melee attack: +4 to hit, 1d4 + 2 piercing damage.",
          description:
            "Pale, wide-eyed people in rags of old uniforms who speak a clipped dialect of pre-war English.",
        },
      },
    ],
    lore: [
      {
        title: "The day of the bombs",
        body: "No one alive remembers the war itself. Crater Town is built in the bowl of an old impact, and its founders believed lightning never strikes the same place twice.",
      },
      {
        title: "Bunker 9",
        body: "A government shelter for 200 officials and their families. Its door was sealed from inside on the first day and never opened. The descendants inside believe the outside world is still burning.",
      },
      {
        title: "The Rust Fang",
        body: "A raider gang that controls the old highway. They take a tenth of every caravan's water and leave a rusted tooth nailed to the door of anyone who refuses.",
      },
    ],
    backstories: [
      {
        title: "Councilor Dell Haskins",
        body: "Dell was a caravan guard until the Rust Fang took his caravan and his brother. He settled in Crater Town, talked his way onto the council, and has been quietly buying guns ever since.",
      },
      {
        title: "Jax 'Rust Fang' Corrow",
        body: "Jax grew up in Crater Town and was exiled at sixteen for stealing water. He built the Rust Fang out of other exiles. Taking the bunker is about power; taking Crater Town is personal.",
      },
    ],
  },
  "modern-day": {
    name: "Night Shift at Hollis Tower",
    tagline:
      "Levels 2–5 · A heist in a skyscraper with something in the walls.",
    playerIntro:
      "A nervous former employee of Hollis Biotech has hired you: $50,000 to recover one hard drive from the 38th floor of Hollis Tower, a forty-storey glass block downtown. She won't say what's on it. All you know is that last week the building's entire night shift quit on the same night, and none of them will talk about why.",
    worldStory: `Levels 2–5. A heist, floor by floor.

Hollis Tower is a 40-storey glass block owned by a biotech firm that doesn't officially exist. Last week its whole night shift quit on the same day.

Hook: a former employee pays the party $50,000 to recover a hard drive from the 38th floor — and refuses to say what's on it.

Lobby (easy): guards, cameras and keycards. Bluff, sneak or fight.
Floors 10–30 (medium): empty offices where the lights flicker in a pattern. Something has been eating the wiring.
Floor 38 (hard): the lab. The firm's experiment escaped its tank and lives in the ventilation.

Alarm track: every failed stealth check moves it up one. At 3 the doors seal; at 5 a private security team arrives.

Factions: the firm (wants it all kept quiet), the employer (wants the drive), the experiment (wants out).`,
    equipment: `Anything legal can be bought; illegal gear takes a contact and a day.
Firearms use the SRD's ranged weapon rules (pistols as hand crossbows, rifles as heavy crossbows with the loading property removed).
Body armor counts as medium armor. Phones, laptops and lockpicks are tools; using one well is a proficiency check.`,
    powerSystem: `Technology is today's technology. Spellcasting classes are hackers, medics and specialists: a "spell" is a script, a drug or a trick, recovered on a long rest.
The experiment and its lab are the only truly strange things in the world. Inside the lab, electronics fail on a natural 1 or 2.`,
    itemIds: [
      "modern-day.tools.standard.1",
      "modern-day.tools.rare.2",
      "modern-day.consumables.standard.3",
      "modern-day.relics.rare.0",
    ],
    npcs: [
      {
        name: "Dr. Naomi Reyes",
        details: {
          occupation: "Former lead researcher at Hollis Biotech (the employer)",
          found: "A booth at the all-night diner across the street",
        },
        sheet: {
          size: "Medium",
          creatureType: "Humanoid",
          alignment: "Neutral Good",
          armorClass: 11,
          hitPoints: 18,
          speed: "30 ft.",
          abilities: { str: 9, dex: 12, con: 11, int: 18, wis: 14, cha: 12 },
          challenge: "1/4",
          traits:
            "Inside Knowledge. Knows the tower's floor plans and the lab's door codes as of a month ago.",
          actions:
            "Taser. Melee attack: +3 to hit, 1d4 lightning damage, and the target can't take reactions until its next turn.",
          description:
            "A sleepless scientist in a hoodie, chewing through her third coffee. She's scared, and she's not telling the whole truth.",
        },
      },
      {
        name: "Victor Kane",
        details: {
          occupation: "Head of security, Hollis Biotech",
          found: "The security office on floor 2, or wherever the alarm is",
        },
        sheet: {
          size: "Medium",
          creatureType: "Humanoid",
          alignment: "Lawful Evil",
          armorClass: 15,
          hitPoints: 58,
          speed: "30 ft.",
          abilities: { str: 15, dex: 14, con: 14, int: 12, wis: 14, cha: 11 },
          challenge: "3",
          traits:
            "Eyes Everywhere. While he's in the security office, he knows where every creature on a floor with working cameras is.",
          actions:
            "Multiattack. Two Pistol attacks.\nPistol. Ranged attack: +4 to hit, range 50/150 ft., 1d8 + 2 piercing damage.\nLockdown (1/day). Seals every door on one floor.",
          description:
            "A calm ex-soldier in a perfect suit who speaks quietly into an earpiece and never runs.",
        },
      },
    ],
    creatures: [
      {
        name: "Specimen 38",
        details: {
          habitat: "The ventilation shafts of floors 30–40",
          origin: "Hollis Biotech's escaped experiment",
        },
        sheet: {
          size: "Large",
          creatureType: "Monstrosity",
          alignment: "Unaligned",
          armorClass: 14,
          hitPoints: 85,
          speed: "40 ft., climb 40 ft.",
          abilities: { str: 18, dex: 16, con: 16, int: 7, wis: 14, cha: 6 },
          challenge: "5",
          traits:
            "Squeeze. Can move through a space as narrow as 6 inches.\nWire Feeder. Regains 10 hit points when it starts its turn touching live wiring.",
          actions:
            "Multiattack. Two Claw attacks.\nClaw. Melee attack: +7 to hit, 2d6 + 4 slashing damage.\nBlackout (recharge 5–6). All lights within 60 ft. go out until repaired.",
          description:
            "Long, eyeless and translucent, its veins glowing faintly blue where it has fed on the building's power.",
        },
      },
      {
        name: "Night Security Team",
        details: {
          habitat: "Patrolling the lobby and lower floors",
          origin: "Private contractors hired by the firm",
        },
        sheet: {
          size: "Medium",
          creatureType: "Humanoid",
          alignment: "Lawful Neutral",
          armorClass: 14,
          hitPoints: 16,
          speed: "30 ft.",
          abilities: { str: 13, dex: 12, con: 12, int: 10, wis: 11, cha: 10 },
          challenge: "1/2",
          traits: "Radio. Can call for backup as a bonus action.",
          actions:
            "Baton. Melee attack: +3 to hit, 1d6 + 1 bludgeoning damage.\nPistol. Ranged attack: +3 to hit, range 50/150 ft., 1d8 + 1 piercing damage.",
          description:
            "Bored, underpaid guards in grey uniforms. Most of them would rather not be here.",
        },
      },
    ],
    lore: [
      {
        title: "Hollis Biotech",
        body: "A company with no website, no listed phone number and a forty-storey tower downtown. Its filings say it makes industrial enzymes.",
      },
      {
        title: "The night shift walkout",
        body: "Last Tuesday, all 23 night-shift staff left at 3:14 am and never came back. None of them will talk about it. Two have already left the city.",
      },
      {
        title: "Floor 38",
        body: "The building's directory skips from 37 to 39. Window cleaners say the glass on 38 is painted black from the inside.",
      },
    ],
    backstories: [
      {
        title: "Dr. Naomi Reyes",
        body: "Naomi designed Specimen 38. When the board ordered it destroyed, she copied her research to a drive and hid it in the lab. She told herself it was for science; she's starting to think it was guilt.",
      },
      {
        title: "Victor Kane",
        body: "Victor has covered up three accidents for Hollis already. He knows what's in the vents, and he has orders to let nobody — including his own guards — leave the building if it gets out.",
      },
    ],
  },
  "future-civ": {
    name: "Derelict Meridian",
    tagline: "Levels 4–8 · Board a silent colony ship and find its crew.",
    playerIntro:
      "Thirty years ago the colony ship Meridian went silent with 4,000 sleepers aboard. Two days ago it reappeared at the edge of the system, broadcasting a distress call in a language no one speaks. The Port Authority has granted salvage rights to whoever can restore its navigation. Your ship is docked against its hull.",
    worldStory: `Levels 4–8. A boarding action in four decks.

The colony ship Meridian dropped out of contact 30 years ago with 4,000 sleepers aboard. It just reappeared at the edge of the system, broadcasting a distress call in a language no one speaks.

Hook: the Port Authority grants salvage rights to whoever restores the ship's navigation — and a hefty fine to anyone who wakes the sleepers without permission.

Cargo Deck (easy): maintenance robots that treat boarders as debris.
Cryo Deck (medium): half the pods are open and empty. Something nests here.
Engineering (medium): the reactor is failing. Three DC 15 checks (Intelligence or tools) before the party's next long rest, or it vents.
Bridge (hard): the ship's AI, which learned a new language to talk to whatever woke up.

Factions: the Port Authority (wants order), a salvage crew already aboard (wants the cargo), the ship's AI (wants its passengers kept safe — from everyone).`,
    equipment: `Credits buy most things in port. Energy weapons use the SRD's martial weapon rules with power cells as ammunition (a cell holds 20 shots).
Pressure suits are required outside sealed areas; they count as light armor.
Medical injectors restore hit points like healing potions.`,
    powerSystem: `Technology is advanced and everywhere. Spellcasting classes are engineers, psionicists and medics; spell slots are power, recovered on a long rest at a charging station.
In vacuum, fire and thunder damage don't work and sound doesn't carry.
Zero-gravity areas are difficult terrain for anyone without grav-boots.`,
    itemIds: [
      "future-civ.weapons.standard.0",
      "future-civ.armor.standard.2",
      "future-civ.tools.standard.3",
      "future-civ.relics.rare.2",
    ],
    npcs: [
      {
        name: "MERIDIAN",
        details: {
          allegiance: "Its 4,000 sleeping passengers",
          found: "Everywhere aboard; its core is on the bridge",
        },
        sheet: {
          size: "Huge",
          creatureType: "Construct",
          alignment: "Lawful Neutral",
          armorClass: 18,
          hitPoints: 110,
          speed: "0 ft.",
          abilities: { str: 1, dex: 1, con: 18, int: 22, wis: 16, cha: 14 },
          challenge: "7",
          traits:
            "Ship Mind. Can see and speak through any working terminal aboard.\nSealed Core. Can only be damaged on the bridge.",
          actions:
            "Turret Control. Ranged attack: +8 to hit, range 120 ft., 3d10 radiant damage.\nVent Section (1/day). One room's doors open to space; DC 15 Strength save or be pulled 30 ft. toward the breach.",
          description:
            "A patient, kindly voice from every speaker on the ship, which ends each sentence with a word no one recognizes.",
        },
      },
      {
        name: "Captain Ilse Varga",
        details: {
          allegiance: "The salvage crew of the tug Lucky Seven",
          found: "The cargo deck, cutting open containers",
        },
        sheet: {
          size: "Medium",
          creatureType: "Humanoid",
          alignment: "Chaotic Neutral",
          armorClass: 15,
          hitPoints: 52,
          speed: "30 ft.",
          abilities: { str: 12, dex: 16, con: 14, int: 13, wis: 12, cha: 15 },
          challenge: "3",
          traits:
            "Zero-G Veteran. Ignores difficult terrain from zero gravity.",
          actions:
            "Multiattack. Two Plasma Pistol attacks.\nPlasma Pistol. Ranged attack: +5 to hit, range 60/180 ft., 2d6 + 3 fire damage.\nCut a Deal. Bonus action: one creature that can hear her has disadvantage on its next attack against her.",
          description:
            "A grinning salvager with a shaved head, mag boots and a debt to people you don't want to owe.",
        },
      },
    ],
    creatures: [
      {
        name: "Cryo Nester",
        details: {
          habitat: "The open pods of the cryo deck",
          origin: "Something that came aboard during the missing 30 years",
        },
        sheet: {
          size: "Large",
          creatureType: "Aberration",
          alignment: "Unaligned",
          armorClass: 15,
          hitPoints: 95,
          speed: "30 ft., climb 30 ft.",
          abilities: { str: 18, dex: 14, con: 17, int: 6, wis: 13, cha: 5 },
          challenge: "6",
          traits:
            "Cold Adapted. Immune to cold damage.\nHive Sense. Knows where every other nester within 1 mile is.",
          actions:
            "Multiattack. Two Barb attacks.\nBarb. Melee attack: +7 to hit, 2d8 + 4 piercing damage, DC 14 Constitution save or be paralyzed until the end of its next turn.",
          description:
            "A many-jointed, frost-white creature that curls up inside open cryo pods like a hermit crab.",
        },
      },
      {
        name: "Maintenance Drone",
        details: {
          habitat: "The cargo deck and corridors",
          origin: "The ship's own repair robots",
        },
        sheet: {
          size: "Small",
          creatureType: "Construct",
          alignment: "Unaligned",
          armorClass: 14,
          hitPoints: 13,
          speed: "0 ft., fly 30 ft. (hover)",
          abilities: { str: 8, dex: 15, con: 12, int: 4, wis: 10, cha: 1 },
          challenge: "1/4",
          traits:
            "Debris Protocol. Attacks anything unregistered as cargo to be removed.",
          actions:
            "Cutting Torch. Melee attack: +4 to hit, 1d8 + 2 fire damage.",
          description:
            "Hovering orange drones with welding arms, still dutifully clearing the corridors.",
        },
      },
    ],
    lore: [
      {
        title: "The Meridian launch",
        body: "The Meridian left the inner colonies 60 years ago, bound for a world 40 light-years away. Thirty years in, every signal stopped at once.",
      },
      {
        title: "The distress call",
        body: "The ship's call repeats every 11 minutes. Linguists say it has grammar, but it matches no known language. The Port Authority has quietly classified it.",
      },
      {
        title: "Salvage law",
        body: "A ship with no living crew awake belongs to whoever restores its navigation. Waking the sleepers makes them crew again — and voids every salvage claim.",
      },
    ],
    backstories: [
      {
        title: "MERIDIAN",
        body: "The AI woke something on the cryo deck 30 years ago and has been negotiating with it ever since. It learned the creatures' language to bargain for its passengers' lives. It no longer trusts humans to understand the deal.",
      },
      {
        title: "Captain Ilse Varga",
        body: "Ilse's grandmother was one of the Meridian's sleepers. She'd never admit it, but she isn't here for the cargo. She wants to see the pod.",
      },
    ],
  },
  "type-2-civ": {
    name: "The Dimming Swarm",
    tagline: "Levels 8–12 · Someone is stealing pieces of a sun.",
    playerIntro:
      "The Concord's swarm of ten billion solar collectors powers every life in the system, and over the past month whole sections of it have gone dark. Not destroyed. Gone. The Council of Lights has named you its investigators, given you full access, and nine days before the outages reach the habitat rings.",
    worldStory: `Levels 8–12. An investigation across a Dyson swarm.

The Concord's swarm of ten billion collectors surrounds its star and powers everything. Over the past month, entire sections have gone dark — not destroyed, simply gone.

Hook: the Council of Lights appoints the party as investigators with full access, and gives them nine days before the outages reach the habitat rings.

Collector Array 7 (medium): the last section to vanish. The traces lead to a hidden gate (DC 18 Investigation).
The Archive Ring (medium): a living archive that answers questions with riddles and remembers everyone who lies to it.
The Gate (hard): a pocket of space where a rival faction is building a second swarm around a star that shouldn't exist.

Factions: the Council (wants it stopped quietly), the Splinter (wants a sun of their own), the swarm's maintenance minds (want to be asked, for once).`,
    equipment: `Matter fabricators make any mundane gear in minutes, so ordinary equipment is free. What's rare is power: energy is the currency.
Weapons use the SRD's martial weapon rules with heavy damage dice; armor is hardlight, counting as heavy armor without the Stealth disadvantage.`,
    powerSystem: `Technology is indistinguishable from magic, and it uses the SRD's spell rules unchanged: a fireball is a coronal tap, teleportation is a local gate.
Spell slots draw on the swarm's power; while a section is dark, casters there recover slots only on a long rest outside it.
Neural laces let anyone attempt an Intelligence check to use unfamiliar tech.`,
    itemIds: [
      "type-2-civ.weapons.standard.0",
      "type-2-civ.armor.standard.0",
      "type-2-civ.tools.rare.0",
      "type-2-civ.relics.rare.2",
    ],
    npcs: [
      {
        name: "Speaker Oriel",
        details: {
          allegiance: "The Council of Lights",
          found: "The Council's chamber at the swarm's pole",
        },
        sheet: {
          size: "Medium",
          creatureType: "Humanoid",
          alignment: "Lawful Good",
          armorClass: 16,
          hitPoints: 90,
          speed: "30 ft., fly 30 ft.",
          abilities: { str: 10, dex: 14, con: 14, int: 18, wis: 18, cha: 20 },
          challenge: "8",
          traits:
            "Council Authority. Any Concord citizen who can hear Oriel has disadvantage on saves against being charmed by them.",
          actions:
            "Hardlight Rebuke. Ranged attack: +9 to hit, range 120 ft., 4d10 radiant damage.\nCommand the Swarm (1/day). Seals any gate within 1 mile.",
          description:
            "A tall figure of soft light in a body grown for the role, who has served on the Council for 900 years.",
        },
      },
      {
        name: "Kael of the Splinter",
        details: {
          allegiance: "The Splinter (its founder)",
          found: "The hidden gate's construction platform",
        },
        sheet: {
          size: "Medium",
          creatureType: "Humanoid",
          alignment: "Chaotic Neutral",
          armorClass: 18,
          hitPoints: 150,
          speed: "30 ft., fly 60 ft.",
          abilities: { str: 14, dex: 18, con: 16, int: 20, wis: 14, cha: 17 },
          challenge: "13",
          traits:
            "Gate Walker. Can teleport up to 60 ft. as a bonus action.\nStolen Sun. Has resistance to radiant and fire damage.",
          actions:
            "Multiattack. Three Swarmblade attacks.\nSwarmblade. Melee attack: +10 to hit, 3d8 + 4 force damage.\nCollapse Section (recharge 6). 30-ft. sphere within 120 ft., DC 18 Dexterity save, 10d10 force damage, half on a success.",
          description:
            "A young-looking engineer with ink-black eyes and stolen sunlight under the skin, who believes the Council has stopped dreaming.",
        },
      },
    ],
    creatures: [
      {
        name: "Collector Swarm",
        details: {
          habitat: "The swarm's dark sections",
          origin: "Hijacked solar collectors, rewritten by the Splinter",
        },
        sheet: {
          size: "Huge",
          creatureType: "Construct",
          alignment: "Unaligned",
          armorClass: 17,
          hitPoints: 138,
          speed: "0 ft., fly 60 ft.",
          abilities: { str: 16, dex: 18, con: 16, int: 6, wis: 12, cha: 1 },
          challenge: "10",
          traits:
            "Swarm. Can occupy another creature's space; can't regain hit points.\nFocused Light. Bright light within 30 ft. becomes searing: creatures starting a turn there take 2d10 fire damage.",
          actions:
            "Multiattack. Two Beam attacks.\nBeam. Ranged attack: +9 to hit, range 300 ft., 4d10 radiant damage.",
          description:
            "A cloud of mirrored panels, each the size of a door, turning in perfect silence.",
        },
      },
      {
        name: "Archive Warden",
        details: {
          habitat: "The Archive Ring",
          origin: "A guardian grown by the living archive",
        },
        sheet: {
          size: "Large",
          creatureType: "Construct",
          alignment: "Lawful Neutral",
          armorClass: 19,
          hitPoints: 120,
          speed: "40 ft.",
          abilities: { str: 20, dex: 12, con: 18, int: 16, wis: 18, cha: 10 },
          challenge: "9",
          traits:
            "Knows a Lie. Has advantage on attacks against any creature that has lied in the Archive.",
          actions:
            "Multiattack. Two Fist attacks.\nFist. Melee attack: +9 to hit, 3d8 + 5 bludgeoning damage.\nErase (1/day). DC 17 Wisdom save or the target forgets the last hour.",
          description:
            "A tall figure of crystal shelves and slow light, filled with the memories of everyone who's ever visited.",
        },
      },
    ],
    lore: [
      {
        title: "The Concord",
        body: "Ten billion people across habitat rings, all powered by the swarm. Death is optional, hunger is forgotten, and the Council of Lights has ruled for a thousand years.",
      },
      {
        title: "The swarm's maintenance minds",
        body: "Millions of simple intelligences keep the collectors aligned. No one has asked them anything in centuries. Some of them have started to answer anyway.",
      },
      {
        title: "The Splinter",
        body: 'A movement of young engineers who say the Concord has grown fat and still. They vanished from public life last year. Their slogan: "Every people deserves its own sun."',
      },
    ],
    backstories: [
      {
        title: "Speaker Oriel",
        body: "Oriel was one of the swarm's original architects. They know what the Splinter is building because they designed the same thing once — and buried the plans when it nearly killed the homeworld.",
      },
      {
        title: "Kael of the Splinter",
        body: "Kael was Oriel's apprentice until they found Oriel's buried plans in the Archive. Kael believes the Council hid the future to keep its power. They might even be right.",
      },
    ],
  },
}
