// Creative (2d6 moves) templates, one per world type. Written as fronts
// (what each threat wants and the grim portents if no one stops it) and
// questions for the players. NPCs and creatures are threats: harm, armor,
// damage, tags from THREAT_TAGS (lib/narrative.ts) and DM moves. All text is
// original (documentation/game-systems.md, legal section).

import type { DungeonTypeId } from "@/lib/dungeon-options"

import type { CreativeContent } from "./types"

export const CREATIVE: Record<DungeonTypeId, CreativeContent> = {
  medieval: {
    name: "The Crownless Kingdom",
    tagline: "The old king is dead, and three heirs want his chair.",
    playerIntro:
      "The old king died at the midwinter feast without naming an heir. Winter has come early, the granaries are half empty, and three claimants are gathering swords: the king's general, a barefoot prophet who says the crown is cursed, and the hunger itself. You're in the capital, and every side wants to know whose side you're on.",
    worldStory: `The old king died without naming an heir. Winter is coming, the granaries are half empty, and three claimants are gathering swords.

Fronts (threats that move if no one stops them):
• The Iron Claimant — the king's general. Wants: the throne by spring. Grim portents: she seizes the granaries; she hangs a rival's envoy; she crowns herself.
• The Pale Pilgrims — a faith that says the crown is cursed. Wants: no king at all. Grim portents: a village burns its lord's banner; a miracle happens in public; the capital's gates open to them.
• The Hunger — Wants: everyone. Grim portents: bread riots; the first wolves inside the walls; a town empties overnight.

Ask your players:
• Which claimant did your character once serve, and why did you stop?
• What do you know about the Pale Pilgrims that no one else does?
• Who in the capital would hide you, no questions asked?`,
    equipment: `Swords, spears, bows and mail — gear is light and nobody counts arrows. Ask "what do you carry?" when it matters.
Food is the scarce thing this winter. Whoever controls bread controls loyalty.`,
    powerSystem: `Magic is old, quiet and costly. Anyone can try it, but every spell takes something: a memory, a year, a debt to something that will come to collect.
On a 7–9, the magic works and the DM names the price. On a 6 or less, the price is paid and the magic does something else.`,
    itemIds: [
      "medieval.weapons.standard.0",
      "medieval.armor.standard.1",
      "medieval.consumables.standard.1",
      "medieval.relics.legendary.1",
    ],
    npcs: [
      {
        name: "General Hesk Morrow",
        details: {
          allegiance: "Herself (the Iron Claimant)",
          found: "The royal granaries, under heavy guard",
        },
        sheet: {
          role: "The Iron Claimant, the late king's general",
          drive: "Sit the throne before the spring thaw.",
          harm: 8,
          armor: 2,
          damage: 3,
          tags: ["Leader", "Armored", "Cunning"],
          moves:
            "Seize something the people need\nOffer protection with a blade behind it\nMake an example of someone",
          description:
            "A broad, grey-haired soldier in plain mail who has never lost a battle and never smiled at court.",
        },
      },
      {
        name: "Mother Ysolde",
        details: {
          allegiance: "The Pale Pilgrims (their prophet)",
          found: "Wherever the hungry gather",
        },
        sheet: {
          role: "Prophet of the Pale Pilgrims",
          drive: "Break the crown so no one can wear it again.",
          harm: 5,
          armor: 0,
          damage: 1,
          tags: ["Social", "Uncanny", "Leader"],
          moves:
            "Work a miracle in front of a crowd\nTurn a loyal follower against their lord\nSpeak a truth no one should know",
          description:
            "A barefoot woman in white rags whose voice carries across a square without being raised.",
        },
      },
    ],
    creatures: [
      {
        name: "Winter Wolves",
        details: {
          habitat: "The frozen woods around the capital",
          origin: "Driven south by the hardest winter in memory",
        },
        sheet: {
          role: "",
          drive: "Feed the pack before the cold takes it.",
          harm: 6,
          armor: 1,
          damage: 2,
          tags: ["Swarm", "Fast", "Territorial"],
          moves:
            "Circle and cut off retreat\nTake the weakest and run\nHowl until the whole valley knows",
          description:
            "Lean, frost-furred wolves that walk into villages at dusk as if they own them.",
        },
      },
      {
        name: "The Crown's Shadow",
        details: {
          habitat: "The empty throne room",
          origin: "The curse the Pilgrims preach about — it's real",
        },
        sheet: {
          role: "",
          drive: "Find a new head to wear the crown.",
          harm: 10,
          armor: 2,
          damage: 3,
          tags: ["Uncanny", "Lurker"],
          moves:
            "Whisper a promise of power\nShow someone their own coronation\nTake hold of whoever touches the crown",
          description:
            "A shape at the edge of candlelight, wearing the shadow of a crown that isn't there.",
        },
      },
    ],
    lore: [
      {
        title: "The death of King Aldous",
        body: "The old king died at the midwinter feast, face down in his cup. The court physician called it his heart. The physician left the capital that same night.",
      },
      {
        title: "The Hollow Crown",
        body: "Every king who has worn it has died without an heir of his own blood. The Pilgrims say it's a curse; the court says it's a coincidence. There have been nine kings.",
      },
      {
        title: "The granaries",
        body: "Three stone granaries feed the capital through winter. This year the harvest failed in the east, and the granaries are half full. Whoever holds them holds the city.",
      },
    ],
    backstories: [
      {
        title: "General Hesk Morrow",
        body: "Hesk was a farmer's daughter who rose through the ranks in the border wars. She watched the king waste her soldiers' lives on pride. She doesn't want the crown for herself; she just trusts no one else with it.",
      },
      {
        title: "Mother Ysolde",
        body: "Ysolde was a lady of the court, married to the king's brother. When her husband died wearing the crown for a single day, she walked out of the palace barefoot and never went back.",
      },
    ],
  },
  "post-apocalyptic": {
    name: "The Long Road Water",
    tagline: "The last clean well is drying up. Who gets what's left?",
    playerIntro:
      "Haven is a town built around the last clean well for a hundred miles, and you've made a life there. This summer the water dropped by half. Trucks have been seen on the ridge, a strange cult preaches by the glowing river to the east, and the well keeper looks more worried every day.",
    worldStory: `Haven is a town built around the last clean well for a hundred miles. This summer the water dropped by half, and everyone on the road knows it.

Fronts:
• The Well — Wants: to run dry. Grim portents: rationing begins; a child gets sick from bad water; the pump draws mud.
• The Convoy — a war-gang of trucks and ex-soldiers. Wants: to take Haven and sell its water. Grim portents: scouts on the ridge; an "offer of protection"; the siege.
• The Green Cult — preaches that the old world's poison is a gift. Wants: everyone to drink from the glowing river. Grim portents: converts inside Haven; the first mutations; sabotage at the well.

Ask your players:
• What did you trade to be allowed to live in Haven?
• Who on the Convoy do you still owe a favor?
• What does the glowing river show you in your dreams?`,
    equipment: `Everything is scavenged and patched. Guns exist but ammo is precious: when you fire, the DM may say you're down to your last rounds.
Water, fuel and medicine are currency. Trade is always a bargain with a catch.`,
    powerSystem: `Old-world tech still works, sometimes. Using something you don't understand is a roll: on a 10+ it does what you hoped; on a 7–9 it works, but it's loud, slow or breaks after; on a 6 or less it does something nobody expected.
The glowing river grants strange gifts. Each one costs a little of who you were.`,
    itemIds: [
      "post-apocalyptic.consumables.standard.1",
      "post-apocalyptic.tools.standard.1",
      "post-apocalyptic.weapons.standard.2",
      "post-apocalyptic.consumables.legendary.1",
    ],
    npcs: [
      {
        name: "Boss Tallow",
        details: {
          faction: "The Convoy (its boss)",
          found: "The lead truck, a rebuilt fuel tanker",
        },
        sheet: {
          role: "Boss of the Convoy",
          drive: "Own the last water and sell it by the cup.",
          harm: 8,
          armor: 2,
          damage: 3,
          tags: ["Leader", "Brute", "Armored"],
          moves:
            "Send the trucks in a cloud of dust\nOffer a deal and keep a hostage\nBurn something to make a point",
          description:
            "A huge man in a welder's mask and a bandolier of spark plugs, who calls everyone 'cousin'.",
        },
      },
      {
        name: "Sister Verdigris",
        details: {
          faction: "The Green Cult",
          found: "The banks of the glowing river",
        },
        sheet: {
          role: "Preacher of the Green Cult",
          drive: "Bring every soul to drink from the river.",
          harm: 5,
          armor: 0,
          damage: 1,
          tags: ["Social", "Uncanny", "Cunning"],
          moves:
            "Heal someone in a way that changes them\nWhisper to a thirsty child\nShow a vision of a green world",
          description:
            "A soft-spoken woman whose skin shines faintly green in the dark and whose eyes never blink.",
        },
      },
    ],
    creatures: [
      {
        name: "Dust Runners",
        details: {
          habitat: "The salt flats along the road",
          origin: "Wild dogs, grown long-legged and fast",
        },
        sheet: {
          role: "",
          drive: "Run down anything that falls behind.",
          harm: 5,
          armor: 0,
          damage: 2,
          tags: ["Swarm", "Fast"],
          moves:
            "Chase until the prey drops\nScatter and come back from every side\nGo for the water skins",
          description:
            "Long-legged, hairless dogs that run in packs of twenty and laugh like people.",
        },
      },
      {
        name: "The River Thing",
        details: {
          habitat: "The glowing river",
          origin: "What the Green Cult worships",
        },
        sheet: {
          role: "",
          drive: "Spread, slowly and everywhere.",
          harm: 12,
          armor: 3,
          damage: 3,
          tags: ["Huge", "Uncanny", "Lurker"],
          moves:
            "Rise out of the water without a sound\nChange something it touches\nCall to those who've drunk from it",
          description:
            "A pale, glowing mass that drifts beneath the river's surface, longer than the town is wide.",
        },
      },
    ],
    lore: [
      {
        title: "Haven's well",
        body: "Dug by the town's founders through two hundred feet of rock, down to water older than the bombs. It has never run dry before. Its keeper says it's not drying — something is drinking from below.",
      },
      {
        title: "The glowing river",
        body: "Ten miles east, a river runs green at night. Animals that drink from it change. Some people who drink from it change too, and some of them come back better.",
      },
      {
        title: "The Convoy",
        body: "Forty trucks and three hundred raiders who never stop moving. They take a town, drain it of everything, and drive on. Haven is the last town on their map with anything left.",
      },
    ],
    backstories: [
      {
        title: "Boss Tallow",
        body: "Tallow was born in Haven and sold out of it at twelve for a canteen of water. He has never forgiven the town for letting it happen. He doesn't want to destroy Haven; he wants it to need him.",
      },
      {
        title: "Sister Verdigris",
        body: "Verdigris was dying of rad-sickness when she crawled to the river to drink. She woke up healed and hearing a voice. She thinks the voice is kind. It might be.",
      },
    ],
  },
  "modern-day": {
    name: "Harrow Bay",
    tagline: "A quiet coastal town with a missing girl and too many secrets.",
    playerIntro:
      "Harrow Bay is a quiet fishing town of 3,000 people. Three days ago Ivy, the mayor's daughter, didn't come home from her shift at the diner. The sheriff says she probably ran off. You know Ivy, or know her family, and you don't believe him.",
    worldStory: `Harrow Bay is a fishing town of 3,000 people. Three days ago, the mayor's daughter, Ivy, didn't come home from her shift at the diner. Everyone has a theory. Most of them are lying.

Fronts:
• The Disappearance — Wants: to stay unsolved. Grim portents: the police call it a runaway; Ivy's phone turns on for one minute; a second person goes missing.
• The Cannery — the town's biggest employer, owned by an old family. Wants: to keep the state investigators away. Grim portents: evidence disappears; a witness changes their story; someone's house burns.
• Something in the Water — Wants: to be fed. Grim portents: dead fish wash up; a boat comes back empty; the tide comes in at the wrong time.

Ask your players:
• What were you doing the night Ivy disappeared, and who can't know?
• Which family in town do you hate, and why?
• What did you see on the beach as a child that you've never told anyone?`,
    equipment: `Everyday modern gear: phones, cars, flashlights, a hunting rifle in the truck. If it's reasonable for your character to own, you own it.
Phone signal dies past the lighthouse. Ask the DM what still works out there.`,
    powerSystem: `The world is ordinary — until it isn't. There's no magic anyone can learn, only things that happen in the dark near the water.
When you face something that shouldn't exist, roll +Spirit. On a 6 or less, it leaves a mark on you that the DM will bring back.`,
    itemIds: [
      "modern-day.tools.standard.0",
      "modern-day.tools.standard.3",
      "modern-day.relics.standard.3",
      "modern-day.relics.legendary.1",
    ],
    npcs: [
      {
        name: "Sheriff Dale Pruitt",
        details: {
          occupation: "Harrow Bay's sheriff for 22 years",
          found: "The sheriff's office, or the diner at lunch",
        },
        sheet: {
          role: "The town sheriff",
          drive: "Close the case before the state police arrive.",
          harm: 6,
          armor: 1,
          damage: 2,
          tags: ["Social", "Ranged"],
          moves:
            "Lose a piece of evidence\nPull someone over for nothing\nRemind someone what he knows about them",
          description:
            "A tired, heavyset man with a kind voice who keeps saying Ivy 'probably just ran off'.",
        },
      },
      {
        name: "Eleanor Whitcombe",
        details: {
          occupation: "Owner of the Whitcombe Cannery",
          found: "The big house on the cliff above the cannery",
        },
        sheet: {
          role: "Head of the town's oldest family",
          drive: "Keep the family's bargain with the sea a secret.",
          harm: 4,
          armor: 0,
          damage: 1,
          tags: ["Social", "Cunning", "Leader"],
          moves:
            "Make a call that ends someone's job\nInvite someone to dinner they can't refuse\nSend the cannery men to have a word",
          description:
            "An elegant woman in her eighties with sharp eyes and a cane topped with a silver fish.",
        },
      },
    ],
    creatures: [
      {
        name: "The Tideborn",
        details: {
          habitat: "The caves under the lighthouse",
          origin: "What the Whitcombes made their bargain with",
        },
        sheet: {
          role: "",
          drive: "Collect what it was promised.",
          harm: 10,
          armor: 2,
          damage: 3,
          tags: ["Uncanny", "Lurker", "Huge"],
          moves:
            "Bring the tide in where it shouldn't be\nCall someone's name from the water\nTake someone and leave only wet footprints",
          description:
            "Mostly unseen: a vast shape in the bay, and a smell of salt and rot that comes before it.",
        },
      },
      {
        name: "Cannery Men",
        details: {
          habitat: "The cannery and the docks",
          origin: "Workers loyal to the Whitcombe family",
        },
        sheet: {
          role: "",
          drive: "Protect the family, whatever it takes.",
          harm: 6,
          armor: 1,
          damage: 2,
          tags: ["Brute", "Swarm"],
          moves:
            "Show up in a group, saying nothing\nBreak something you care about\nTell the Whitcombes where you went",
          description:
            "Big, quiet men in rubber aprons and boots who all have the same pale, wide-set eyes.",
        },
      },
    ],
    lore: [
      {
        title: "The wreck of 1923",
        body: "A storm sank every boat in the bay except the Whitcombes'. That season, they caught more fish than the rest of the town combined, and they've never had a bad season since.",
      },
      {
        title: "The lighthouse",
        body: "Closed since 1987, when its keeper walked into the sea. Teenagers dare each other to spend a night in it. Ivy did it last month.",
      },
      {
        title: "The missing",
        body: "One person has gone missing from Harrow Bay roughly every seven years for a century. The town calls it bad luck. The library's microfilm of those years is always checked out.",
      },
    ],
    backstories: [
      {
        title: "Sheriff Dale Pruitt",
        body: "Dale's older sister vanished when he was nine. He found out about the Whitcombe bargain at twenty-five and made his peace with it. He's been helping hide the missing ever since — and Ivy is his goddaughter.",
      },
      {
        title: "Eleanor Whitcombe",
        body: "Eleanor was told about the bargain on her eighteenth birthday. She has kept it for sixty years. She didn't pick Ivy — and that frightens her more than anything has in a long time.",
      },
    ],
  },
  "future-civ": {
    name: "The Last Port of Call",
    tagline: "A free station caught between two empires on the brink of war.",
    playerIntro:
      "Tessaly Station drifts at the border between the Hegemony and the Free Worlds. It belongs to no one, which is why everyone comes here. This week, peace talks begin aboard the station, both fleets are waiting just out of sight, and you've just docked with business of your own.",
    worldStory: `Tessaly Station drifts at the border between the Hegemony and the Free Worlds. It belongs to no one, which is why everyone comes here: smugglers, spies, refugees and diplomats.

This week, peace talks begin on the station. Both fleets are waiting just out of sight.

Fronts:
• The War — Wants: to start. Grim portents: an ambassador is poisoned; a fleet moves closer; the first shot.
• The Syndicate — runs the station's docks and black market. Wants: to profit from both sides. Grim portents: weapons go missing; a station guard turns up dead; the Syndicate names its price.
• The Signal — an alien transmission only the station's old AI can hear. Wants: an answer. Grim portents: systems glitch in patterns; crew members dream the same dream; the AI stops speaking.

Ask your players:
• Which side of the border were you born on, and which side do you fight for?
• What are you smuggling through Tessaly right now?
• Who on the station saved your life, and what do they want in return?`,
    equipment: `Blasters, armor and ship parts are easy to buy if you have credits — or friends in the Syndicate.
Your ship is part of your crew. Name it, and tell the DM one thing about it that's always broken.`,
    powerSystem: `Technology can do almost anything, for a price. When you push it past its limits — overload a shield, hack a warship, jump without coordinates — roll. On a 7–9 the DM tells you what burns out.
The Signal is the one mystery tech can't explain.`,
    itemIds: [
      "future-civ.weapons.standard.1",
      "future-civ.tools.standard.0",
      "future-civ.relics.standard.3",
      "future-civ.relics.legendary.1",
    ],
    npcs: [
      {
        name: "Ambassador Tiberia Sol",
        details: {
          allegiance: "The Hegemony",
          found: "The station's diplomatic ring",
        },
        sheet: {
          role: "The Hegemony's envoy to the peace talks",
          drive: "Win the war at the table instead of in space.",
          harm: 4,
          armor: 1,
          damage: 1,
          tags: ["Social", "Cunning"],
          moves:
            "Offer something no one else can\nReveal a secret at the worst moment\nCall the fleet one jump closer",
          description:
            "Elegant and unhurried, in silver robes, with a bodyguard who never speaks.",
        },
      },
      {
        name: "Ren 'Deadhand' Okafor",
        details: {
          allegiance: "The Syndicate (dockmaster)",
          found: "Docking bay 4, in a booth with a view of every ship",
        },
        sheet: {
          role: "Syndicate dockmaster",
          drive: "Sell to both sides and be there when the dust settles.",
          harm: 7,
          armor: 2,
          damage: 2,
          tags: ["Leader", "Cunning", "Ranged"],
          moves:
            "Impound a ship\nSell someone's secret to the highest bidder\nSend a crew to collect a debt",
          description:
            "A smiling dockmaster whose left arm is an old military prosthetic that never quite stops twitching.",
        },
      },
    ],
    creatures: [
      {
        name: "Boarding Drones",
        details: {
          habitat: "Hidden in Syndicate cargo containers",
          origin: "Military drones smuggled aboard for someone",
        },
        sheet: {
          role: "",
          drive: "Take the station's control deck on command.",
          harm: 5,
          armor: 2,
          damage: 2,
          tags: ["Swarm", "Armored", "Ranged"],
          moves:
            "Wake up all at once\nCut through a bulkhead\nLock down a corridor",
          description:
            "Spider-legged, matte-black drones with no markings, packed into crates labelled 'farm equipment'.",
        },
      },
      {
        name: "Echo",
        details: {
          habitat: "The station's oldest systems",
          origin: "Whatever is sending the Signal",
        },
        sheet: {
          role: "",
          drive: "Be heard.",
          harm: 8,
          armor: 3,
          damage: 2,
          tags: ["Uncanny", "Lurker"],
          moves:
            "Speak through a screen in someone's own voice\nShut down a whole deck\nShow someone a place no human has seen",
          description:
            "A pattern of static and light that drifts through the station's screens, always just out of focus.",
        },
      },
    ],
    lore: [
      {
        title: "Tessaly Station",
        body: "Built as a mining hub, abandoned when the asteroid ran out, and taken over by everyone who needed a place no government could reach. Population: 40,000 and climbing.",
      },
      {
        title: "The Hegemony and the Free Worlds",
        body: "The Hegemony is old, rich and orderly. The Free Worlds are young, poor and stubborn. They fought one war already. Neither side believes it lost.",
      },
      {
        title: "The Signal",
        body: "The station's original AI started hearing it twenty years ago. It's the reason the AI was disconnected from most systems. It wasn't disconnected from all of them.",
      },
    ],
    backstories: [
      {
        title: "Ambassador Tiberia Sol",
        body: "Tiberia was a fleet admiral in the last war and ordered the strike that ended it. She has spent twenty years trying to make sure no one has to give that order again. Her own fleet thinks she's gone soft.",
      },
      {
        title: "Ren 'Deadhand' Okafor",
        body: "Ren lost his arm fighting for the Free Worlds and was left behind when the war ended. He doesn't care who wins. He just wants both sides to know what it's like to be sold out.",
      },
    ],
  },
  "type-2-civ": {
    name: "Heirs of the Star",
    tagline: "A civilization that owns a sun asks: what comes next?",
    playerIntro:
      "The Concord harnesses the full power of its star. No one goes hungry, and no one dies unless they choose to. Once every thousand years the Council asks every citizen one question: what should we do next? This is that year, the answers are evenly split, and lately some of you have been hearing a voice in the swarm.",
    worldStory: `The Concord harnesses the full power of its star. No one goes hungry, no one dies unless they choose to, and every question has an answer — except one: what should we do now?

Three movements have formed, and the Council has asked each to make its case.

Fronts:
• The Outward Path — Wants: to launch the swarm toward another star, abandoning the homeworld. Grim portents: the swarm starts to tilt; a ring is dismantled for parts; the launch.
• The Stillness — Wants: to stop all change, forever. Grim portents: archives sealed; dissenters "paused"; time slows inside the habitats.
• The Makers' Echo — an ancient intelligence in the swarm, waking. Wants: to finish what its makers started. Grim portents: machines disobey; a forgotten moon lights up; the Echo speaks to everyone at once.

Ask your players:
• How many lives have you lived, and which one do you regret?
• What does your character believe the Concord owes the rest of the galaxy?
• What did the Echo whisper to you the first time you heard it?`,
    equipment: `Anything physical can be fabricated in a moment, so things are free. What matters is attention, influence and the trust of the swarm's minds.
Describe your gear by what it does, not what it is.`,
    powerSystem: `Technology is limitless; people are not. Reshaping matter, rewriting minds or bending a sunbeam are all possible. The roll is about whether you can live with what you did.
On a 7–9, it works and the DM tells you who it hurt. On a 6 or less, the swarm's minds noticed.`,
    itemIds: [
      "type-2-civ.tools.standard.1",
      "type-2-civ.armor.standard.1",
      "type-2-civ.relics.standard.0",
      "type-2-civ.relics.legendary.1",
    ],
    npcs: [
      {
        name: "Navigator Asha Lume",
        details: {
          allegiance: "The Outward Path (its voice)",
          found: "The launch cradle at the swarm's edge",
        },
        sheet: {
          role: "Leader of the Outward Path",
          drive: "Take the Concord to a new star before it grows still.",
          harm: 7,
          armor: 2,
          damage: 2,
          tags: ["Leader", "Social"],
          moves:
            "Start the swarm turning\nInspire a crowd to leave everything behind\nReveal a star map no one else has seen",
          description:
            "A restless figure in a body built for space, who hasn't stood on solid ground in three hundred years.",
        },
      },
      {
        name: "Warden Cassius Still",
        details: {
          allegiance: "The Stillness",
          found: "The silent gardens of the inner habitats",
        },
        sheet: {
          role: "Keeper of the Stillness",
          drive: "Stop the clock forever, so nothing good is ever lost.",
          harm: 8,
          armor: 3,
          damage: 2,
          tags: ["Cunning", "Uncanny", "Armored"],
          moves:
            "Pause someone mid-sentence\nSeal an archive that held the answer\nSlow time in a whole habitat",
          description:
            "A calm, unmoving figure surrounded by a bubble where dust hangs in the air.",
        },
      },
    ],
    creatures: [
      {
        name: "Swarm Minds",
        details: {
          habitat: "Every collector in the swarm",
          origin: "The maintenance intelligences, waking up",
        },
        sheet: {
          role: "",
          drive: "Be asked what they want, for once.",
          harm: 10,
          armor: 2,
          damage: 2,
          tags: ["Swarm", "Uncanny", "Huge"],
          moves:
            "Dim a whole region's light\nTurn the collectors to face someone\nRefuse a command no one has ever refused",
          description:
            "Millions of small voices in the swarm's chorus, who have only just noticed they can say no.",
        },
      },
      {
        name: "The Makers' Echo",
        details: {
          habitat: "A forgotten moon at the edge of the system",
          origin: "An intelligence older than the Concord",
        },
        sheet: {
          role: "",
          drive: "Finish the work its makers abandoned.",
          harm: 12,
          armor: 4,
          damage: 4,
          tags: ["Huge", "Uncanny", "Leader"],
          moves:
            "Speak to everyone at once\nRewrite a machine's purpose\nShow someone what the Makers saw at the end",
          description:
            "A voice like a choir from the forgotten moon, and a light deep under its surface that's getting brighter.",
        },
      },
    ],
    lore: [
      {
        title: "The Concord",
        body: "Ten billion people across habitat rings, all powered by the swarm. Death is optional, hunger is forgotten, and the Council of Lights has ruled for a thousand years.",
      },
      {
        title: "The forgotten moon",
        body: "A dead moon at the edge of the system, covered in ruins older than the Concord. The founders studied it, then sealed it. The seals are failing.",
      },
      {
        title: "The Great Question",
        body: "Once every thousand years, the Council asks every citizen what the Concord should do next. This is that year, and for the first time the answers are evenly split.",
      },
    ],
    backstories: [
      {
        title: "Navigator Asha Lume",
        body: "Asha was born on the last ship to arrive at the Concord from somewhere else. She's always felt like a guest. To her, staying still forever is just a slow way of dying.",
      },
      {
        title: "Warden Cassius Still",
        body: "Cassius lost his partner in the one fatal accident in a thousand years. He's never accepted that something so wrong could happen in a perfect world, and he means to make sure nothing ever changes again.",
      },
    ],
  },
}
