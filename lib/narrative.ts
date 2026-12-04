// Creative mode: Chronicon's own 2d6 "moves" system, in the tradition of
// games Powered by the Apocalypse. Game mechanics (2d6 + stat, 10+/7–9/6-)
// aren't copyrightable, but every stat name, move, playbook and line of text
// here must be original. Never copy wording, move names, stat names or
// playbooks from Apocalypse World or any other published game. See
// documentation/game-systems.md.

export type StatId = "might" | "finesse" | "wits" | "heart" | "spirit"

export type Stats = Record<StatId, number>

export const STATS: { id: StatId; label: string; description: string }[] = [
  {
    id: "might",
    label: "Might",
    description: "Force, endurance, raw strength.",
  },
  {
    id: "finesse",
    label: "Finesse",
    description: "Speed, precision, a light touch.",
  },
  {
    id: "wits",
    label: "Wits",
    description: "Noticing, knowing, planning ahead.",
  },
  {
    id: "heart",
    label: "Heart",
    description: "Charm, nerve, connection to others.",
  },
  {
    id: "spirit",
    label: "Spirit",
    description: "Willpower, intuition, the strange and uncanny.",
  },
]

export function statLabel(id: string) {
  return STATS.find((s) => s.id === id)?.label ?? id
}

/** Assign one of these to each stat. */
export const STAT_ARRAY = [2, 1, 1, 0, -1]

export const OUTCOMES = [
  { range: "10+", label: "Strong hit", text: "You do it, cleanly." },
  {
    range: "7–9",
    label: "Weak hit",
    text: "You do it, but there's a cost, a hard choice or a complication.",
  },
  {
    range: "6-",
    label: "Miss",
    text: "It goes wrong. The DM says what happens, and you mark experience.",
  },
]

export const HARM_MAX = 6

/** Moves every character has. Original text. */
export const BASIC_MOVES: { name: string; stat: string; text: string }[] = [
  {
    name: "Push Through",
    stat: "the stat that fits",
    text: "When you act while danger is bearing down, roll. On a hit you get it done; on a weak hit the DM offers a cost, a worse position or a hard choice.",
  },
  {
    name: "Clash",
    stat: "Might",
    text: "When you fight someone who can fight back, roll. On a hit you deal your harm. On a strong hit, also pick one: take no harm, gain the upper ground, or seize something from them.",
  },
  {
    name: "Size Up",
    stat: "Wits",
    text: "When you take a careful look at a person or place, roll. On a strong hit ask the DM three questions; on a weak hit ask one. Answers are true.",
  },
  {
    name: "Sway",
    stat: "Heart",
    text: "When you try to get someone to do what you want, roll. On a strong hit they'll do it. On a weak hit they want something in return first.",
  },
  {
    name: "Reach Beyond",
    stat: "Spirit",
    text: "When you call on magic, strange technology or the unknown, roll. On a hit it answers. On a weak hit it answers in a way you didn't quite expect.",
  },
  {
    name: "Have Their Back",
    stat: "Heart",
    text: "When you help or get in the way of another character, roll. On a hit they add +1 or -2 to their roll. On a weak hit you're exposed to the same danger.",
  },
]

export type Playbook = {
  id: string
  label: string
  description: string
  /** Suggested stat line (a permutation of STAT_ARRAY). */
  suggested: Stats
  moves: { id: string; name: string; text: string }[]
}

/** Pick this many moves from your playbook at creation. */
export const PLAYBOOK_MOVE_PICKS = 2

export const PLAYBOOKS: Playbook[] = [
  {
    id: "vanguard",
    label: "The Vanguard",
    description:
      "First through the door and last to fall. You protect the people behind you.",
    suggested: { might: 2, finesse: 0, wits: 1, heart: 1, spirit: -1 },
    moves: [
      {
        id: "shield-wall",
        name: "Shield Wall",
        text: "When you step in front of an ally, take the harm meant for them, reduced by 1.",
      },
      {
        id: "unshaken",
        name: "Unshaken",
        text: "When you'd be frightened or forced to back down, roll +Might instead of whatever you'd usually roll.",
      },
      {
        id: "brutal-reach",
        name: "Brutal Reach",
        text: "When you Clash, your harm is +1 against anyone who has already hurt an ally this scene.",
      },
      {
        id: "rally",
        name: "Rally",
        text: "When you lead the charge, every ally who follows you takes +1 forward.",
      },
    ],
  },
  {
    id: "shadow",
    label: "The Shadow",
    description: "Unseen, unheard, already gone. Locks, lies and quiet knives.",
    suggested: { might: -1, finesse: 2, wits: 1, heart: 1, spirit: 0 },
    moves: [
      {
        id: "vanish",
        name: "Vanish",
        text: "When there's somewhere to hide, you can disappear from sight. Rolling is only needed if someone is actively hunting you.",
      },
      {
        id: "quick-hands",
        name: "Quick Hands",
        text: "When you lift, plant or swap something under someone's nose, roll +Finesse. On a hit it's done; on a weak hit, someone saw something.",
      },
      {
        id: "from-nowhere",
        name: "From Nowhere",
        text: "When you strike someone who doesn't know you're there, deal +2 harm and take none in return.",
      },
      {
        id: "safehouse",
        name: "Safehouse",
        text: "You always know a place to lie low nearby. Say what it is and what it costs to use.",
      },
    ],
  },
  {
    id: "sage",
    label: "The Sage",
    description:
      "You've read the books, the ruins and the stars. Knowledge is your blade.",
    suggested: { might: -1, finesse: 0, wits: 2, heart: 1, spirit: 1 },
    moves: [
      {
        id: "well-read",
        name: "Well Read",
        text: "When you recall what you know about something, roll +Wits. On a hit the DM tells you something useful; on a strong hit, also how to use it.",
      },
      {
        id: "plan-ahead",
        name: "Plan Ahead",
        text: "When the party follows your plan, everyone gets +1 on their first roll.",
      },
      {
        id: "patch-up",
        name: "Patch Up",
        text: "When you tend someone's wounds with time and tools, heal 2 harm. In a hurry, roll +Wits: on a weak hit, heal 1.",
      },
      {
        id: "seen-it-before",
        name: "Seen It Before",
        text: "Once per session, declare that you've faced exactly this before. The DM tells you one weakness.",
      },
    ],
  },
  {
    id: "mystic",
    label: "The Mystic",
    description:
      "Magic, psionics, impossible tech: something answers when you call.",
    suggested: { might: -1, finesse: 1, wits: 0, heart: 1, spirit: 2 },
    moves: [
      {
        id: "conduit",
        name: "Conduit",
        text: "When you Reach Beyond to cause harm, deal 2 harm to everything in an area. On a weak hit, something there is changed in a way you didn't intend.",
      },
      {
        id: "warding",
        name: "Warding",
        text: "When you shield someone with your power, they take 2 less harm until the scene ends. You can only hold one ward at a time.",
      },
      {
        id: "listen",
        name: "Listen to the Strange",
        text: "When you open yourself to the strange forces in a place, roll +Spirit. On a hit, ask what happened here; on a strong hit, also what's about to.",
      },
      {
        id: "price",
        name: "Pay the Price",
        text: "When you'd miss a Reach Beyond roll, you can take 2 harm to treat it as a weak hit instead.",
      },
    ],
  },
  {
    id: "envoy",
    label: "The Envoy",
    description:
      "Every door opens for the right words. You talk, trade and bargain your way through.",
    suggested: { might: -1, finesse: 1, wits: 1, heart: 2, spirit: 0 },
    moves: [
      {
        id: "silver-tongue",
        name: "Silver Tongue",
        text: "When you Sway someone, you can roll +Heart even when you have nothing to offer them.",
      },
      {
        id: "contacts",
        name: "Contacts",
        text: "When you arrive somewhere new, say who you know here. The DM says what they want from you.",
      },
      {
        id: "read-motives",
        name: "Read Motives",
        text: "When you talk with someone for a while, ask the DM what they really want. They answer honestly.",
      },
      {
        id: "defuse",
        name: "Defuse",
        text: "When a fight is about to break out, roll +Heart. On a hit, everyone stops to listen. On a weak hit, only for a moment.",
      },
    ],
  },
  {
    id: "wanderer",
    label: "The Wanderer",
    description:
      "The wilds, the wastes, the empty roads between. You find the way and what lives along it.",
    suggested: { might: 1, finesse: 1, wits: 2, heart: -1, spirit: 0 },
    moves: [
      {
        id: "pathfinder",
        name: "Pathfinder",
        text: "When you lead the party through dangerous country, roll +Wits. On a hit you arrive safely; on a strong hit you also arrive early or find something useful.",
      },
      {
        id: "companion",
        name: "Companion",
        text: "You have an animal, drone or other companion. Name it and say what it's good at. When it helps you, take +1.",
      },
      {
        id: "tracker",
        name: "Tracker",
        text: "When you follow a trail, you always find where it leads. Roll +Wits only to do it quickly or quietly.",
      },
      {
        id: "ranged",
        name: "Steady Aim",
        text: "When you attack from a distance, roll +Finesse instead of +Might to Clash, and take no harm on a weak hit.",
      },
    ],
  },
]

export function playbookById(id: string | undefined) {
  return PLAYBOOKS.find((p) => p.id === id)
}

/** Tags for creative-mode threats (creatures and dangerous NPCs). */
export const THREAT_TAGS = [
  "Brute",
  "Cunning",
  "Swarm",
  "Lurker",
  "Ranged",
  "Fast",
  "Armored",
  "Uncanny",
  "Territorial",
  "Social",
  "Leader",
  "Huge",
]

export const HARM_CAPACITY_MAX = 12
export const ARMOR_MAX = 4
export const DAMAGE_MAX = 5

// ---- Stored sheet shapes -------------------------------------------------

export type CreativeCharacterSheet = {
  playbook: string
  stats: Stats
  moves: string[]
  look: string
  drive: string
  bonds: string
  /** Missing on characters made before it existed. */
  backstory?: string
}

/** Shared by creative NPCs and creatures. */
export type CreativeThreatSheet = {
  /** NPCs only: who they are in the world. */
  role: string
  /** NPCs: what they want. Creatures: their instinct. */
  drive: string
  /** How much harm it can take before it's out. */
  harm: number
  armor: number
  /** Harm it deals when it lands a blow. */
  damage: number
  tags: string[]
  /** One move per line: what the DM can have it do. */
  moves: string
  description: string
}

export function formatStat(value: number) {
  return value >= 0 ? `+${value}` : `${value}`
}

/** True when the stats use each value of STAT_ARRAY exactly once. */
export function isValidStatLine(stats: Stats) {
  const values = STATS.map(({ id }) => stats[id]).sort((a, b) => b - a)
  return values.every((value, i) => value === STAT_ARRAY[i])
}
