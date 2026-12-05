// Character portraits: a headshot built from layered parts, stored as data
// (like maps) on the character's sheet as `sheet.portrait` and drawn as SVG
// by components/portrait.tsx. Every part is a choice from a fixed list and
// every color a hex value, so a portrait holds no user text (the moderation
// text check skips it, lib/moderation/extract.ts).

export type PortraitPart = {
  id: string
  label: string
}

const parts = <T extends string>(list: [T, string][]) =>
  list.map(([id, label]) => ({ id, label })) as { id: T; label: string }[]

export const FACES = parts([
  ["oval", "Oval"],
  ["round", "Round"],
  ["square", "Square"],
  ["long", "Long"],
  ["heart", "Heart"],
  ["angular", "Angular"],
])
export const EARS = parts([
  ["round", "Round"],
  ["pointed", "Pointed"],
  ["long", "Long pointed"],
  ["none", "Hidden"],
])
export const EYES = parts([
  ["round", "Round"],
  ["almond", "Almond"],
  ["narrow", "Narrow"],
  ["wide", "Wide"],
  ["sleepy", "Heavy-lidded"],
  ["fierce", "Fierce"],
])
export const BROWS = parts([
  ["soft", "Soft"],
  ["thick", "Thick"],
  ["arched", "Arched"],
  ["angry", "Stern"],
  ["worried", "Worried"],
  ["none", "None"],
])
export const NOSES = parts([
  ["button", "Button"],
  ["straight", "Straight"],
  ["long", "Long"],
  ["broad", "Broad"],
  ["hooked", "Hooked"],
  ["snout", "Snout"],
])
export const MOUTHS = parts([
  ["neutral", "Neutral"],
  ["smile", "Smile"],
  ["grin", "Grin"],
  ["smirk", "Smirk"],
  ["frown", "Frown"],
  ["open", "Open"],
  ["fangs", "Fangs"],
  ["tusks", "Tusks"],
])
export const HAIRS = parts([
  ["none", "Bald"],
  ["buzz", "Buzzed"],
  ["short", "Short"],
  ["swept", "Swept"],
  ["spiky", "Spiky"],
  ["bob", "Bob"],
  ["long", "Long"],
  ["ponytail", "Ponytail"],
  ["bun", "Bun"],
  ["braids", "Braids"],
  ["curly", "Curly"],
  ["mohawk", "Mohawk"],
])
export const FACIAL_HAIRS = parts([
  ["none", "None"],
  ["stubble", "Stubble"],
  ["mustache", "Mustache"],
  ["goatee", "Goatee"],
  ["beard", "Beard"],
  ["longbeard", "Long beard"],
])
export const MARKS = parts([
  ["none", "None"],
  ["freckles", "Freckles"],
  ["blush", "Blush"],
  ["scar", "Scar"],
  ["warpaint", "War paint"],
  ["tattoo", "Tattoo"],
  ["lines", "Weathered"],
])
export const HORNS = parts([
  ["none", "None"],
  ["small", "Small"],
  ["long", "Long"],
  ["ram", "Ram"],
])
export const HEADWEAR = parts([
  ["none", "None"],
  ["hood", "Hood"],
  ["helmet", "Helmet"],
  ["crown", "Crown"],
  ["circlet", "Circlet"],
  ["wizard", "Wizard hat"],
  ["bandana", "Bandana"],
  ["headset", "Headset"],
])
export const EYEWEAR = parts([
  ["none", "None"],
  ["eyepatch", "Eyepatch"],
  ["glasses", "Glasses"],
  ["monocle", "Monocle"],
  ["goggles", "Goggles"],
  ["visor", "Visor"],
  ["cybereye", "Cyber eye"],
])
export const OUTFITS = parts([
  ["tunic", "Tunic"],
  ["armor", "Armor"],
  ["robe", "Robe"],
  ["cloak", "Cloak"],
  ["jacket", "Jacket"],
  ["suit", "Flight suit"],
])
export const BACKGROUNDS = parts([
  ["plain", "Plain"],
  ["glow", "Glow"],
  ["fade", "Fade"],
  ["rays", "Rays"],
])

type Ids<T extends { id: string }[]> = T[number]["id"]

export type Portrait = {
  face: Ids<typeof FACES>
  ears: Ids<typeof EARS>
  eyes: Ids<typeof EYES>
  brows: Ids<typeof BROWS>
  nose: Ids<typeof NOSES>
  mouth: Ids<typeof MOUTHS>
  hair: Ids<typeof HAIRS>
  facialHair: Ids<typeof FACIAL_HAIRS>
  marks: Ids<typeof MARKS>
  horns: Ids<typeof HORNS>
  headwear: Ids<typeof HEADWEAR>
  eyewear: Ids<typeof EYEWEAR>
  outfit: Ids<typeof OUTFITS>
  background: Ids<typeof BACKGROUNDS>
  skinColor: string
  hairColor: string
  eyeColor: string
  hornColor: string
  outfitColor: string
  trimColor: string
  backgroundColor: string
}

export type PortraitPartKey = Exclude<keyof Portrait, `${string}Color`>
export type PortraitColorKey = Extract<keyof Portrait, `${string}Color`>

export const PART_OPTIONS: Record<PortraitPartKey, PortraitPart[]> = {
  face: FACES,
  ears: EARS,
  eyes: EYES,
  brows: BROWS,
  nose: NOSES,
  mouth: MOUTHS,
  hair: HAIRS,
  facialHair: FACIAL_HAIRS,
  marks: MARKS,
  horns: HORNS,
  headwear: HEADWEAR,
  eyewear: EYEWEAR,
  outfit: OUTFITS,
  background: BACKGROUNDS,
}

/** Swatches per color; any other hex can be picked with the custom color. */
export const COLOR_SWATCHES: Record<PortraitColorKey, string[]> = {
  skinColor: [
    "#f9dcc4",
    "#f1c9a5",
    "#e0ac83",
    "#c68a5c",
    "#a26a42",
    "#7a4a2c",
    "#5a3420",
    "#3d2416",
    "#e8e4d8",
    "#a9a9b3",
    "#9cc490",
    "#6e9e6a",
    "#9db8d9",
    "#b9a2d6",
    "#c47a6a",
  ],
  hairColor: [
    "#1d1a18",
    "#3b2a20",
    "#6b4428",
    "#a0662f",
    "#d9a35a",
    "#e8d29a",
    "#b5452b",
    "#f0efe9",
    "#8a8a8a",
    "#3f6fb5",
    "#4f9a5a",
    "#8d4bb8",
    "#d65a8c",
  ],
  eyeColor: [
    "#3d2b1f",
    "#6b4428",
    "#4a7bb5",
    "#3f8a6a",
    "#7a8a40",
    "#8a8a99",
    "#c99a2e",
    "#b53a3a",
    "#8d4bb8",
  ],
  hornColor: ["#e8dcc0", "#b8a888", "#6b5a48", "#3a3030", "#b5452b"],
  outfitColor: [
    "#7a2e22",
    "#2f4a7a",
    "#2f5e3c",
    "#5a3d7a",
    "#6b5a43",
    "#3a3a40",
    "#a3743c",
    "#d8d2c4",
    "#1f2a33",
  ],
  trimColor: ["#d4a93a", "#b9bcc4", "#b87333", "#e8e4d8", "#4ad0e0", "#e04a6a"],
  backgroundColor: [
    "#e9d8b5",
    "#c9dbe8",
    "#d8e8c9",
    "#e8c9c9",
    "#d9c9e8",
    "#f2a65a",
    "#5a7ab5",
    "#2a2f3a",
    "#3a2a2a",
    "#1f3a33",
  ],
}

export const COLOR_LABELS: Record<PortraitColorKey, string> = {
  skinColor: "Skin",
  hairColor: "Hair",
  eyeColor: "Eyes",
  hornColor: "Horns",
  outfitColor: "Outfit",
  trimColor: "Metal & trim",
  backgroundColor: "Background",
}

export const DEFAULT_PORTRAIT: Portrait = {
  face: "oval",
  ears: "round",
  eyes: "almond",
  brows: "soft",
  nose: "straight",
  mouth: "smile",
  hair: "swept",
  facialHair: "none",
  marks: "none",
  horns: "none",
  headwear: "none",
  eyewear: "none",
  outfit: "tunic",
  background: "glow",
  skinColor: "#e0ac83",
  hairColor: "#6b4428",
  eyeColor: "#4a7bb5",
  hornColor: "#e8dcc0",
  outfitColor: "#2f4a7a",
  trimColor: "#d4a93a",
  backgroundColor: "#e9d8b5",
}

const HEX = /^#[0-9a-f]{6}$/i

/** Reads a stored portrait; anything unknown falls back to the default. */
export function readPortrait(value: unknown): Portrait | null {
  if (!value || typeof value !== "object") return null
  const data = value as Record<string, unknown>
  const out = { ...DEFAULT_PORTRAIT }
  for (const key of Object.keys(PART_OPTIONS) as PortraitPartKey[]) {
    const v = data[key]
    if (PART_OPTIONS[key].some((o) => o.id === v)) {
      ;(out as Record<string, string>)[key] = v as string
    }
  }
  for (const key of Object.keys(COLOR_SWATCHES) as PortraitColorKey[]) {
    const v = data[key]
    if (typeof v === "string" && HEX.test(v)) out[key] = v.toLowerCase()
  }
  return out
}

/** The portrait on a sheet, if it has one. */
export function sheetPortrait(sheet: unknown): Portrait | null {
  if (!sheet || typeof sheet !== "object") return null
  return readPortrait((sheet as Record<string, unknown>).portrait)
}

function pick<T>(list: readonly T[], rand: () => number) {
  return list[Math.floor(rand() * list.length)]
}

/**
 * A random but sensible portrait: rare extras (horns, eyewear, headwear)
 * stay rare, and fantasy skin tones only turn up now and then.
 */
export function randomPortrait(rand: () => number = Math.random): Portrait {
  const ids = (key: PortraitPartKey) => PART_OPTIONS[key].map((o) => o.id)
  const sometimes = (key: PortraitPartKey, chance: number) =>
    rand() < chance
      ? pick(
          ids(key).filter((id) => id !== "none"),
          rand
        )
      : "none"
  const skins = COLOR_SWATCHES.skinColor
  return {
    face: pick(ids("face"), rand),
    ears: rand() < 0.75 ? "round" : pick(ids("ears"), rand),
    eyes: pick(ids("eyes"), rand),
    brows: pick(
      ids("brows").filter((id) => id !== "none"),
      rand
    ),
    nose:
      rand() < 0.9
        ? pick(["button", "straight", "long", "broad", "hooked"], rand)
        : "snout",
    mouth: pick(["neutral", "smile", "grin", "smirk", "frown"], rand),
    hair: pick(ids("hair"), rand),
    facialHair: rand() < 0.6 ? "none" : pick(ids("facialHair"), rand),
    marks: sometimes("marks", 0.35),
    horns: sometimes("horns", 0.12),
    headwear: sometimes("headwear", 0.3),
    eyewear: sometimes("eyewear", 0.15),
    outfit: pick(ids("outfit"), rand),
    background: pick(ids("background"), rand),
    skinColor:
      rand() < 0.85
        ? pick(skins.slice(0, 8), rand)
        : pick(skins.slice(8), rand),
    hairColor: pick(COLOR_SWATCHES.hairColor, rand),
    eyeColor: pick(COLOR_SWATCHES.eyeColor, rand),
    hornColor: pick(COLOR_SWATCHES.hornColor, rand),
    outfitColor: pick(COLOR_SWATCHES.outfitColor, rand),
    trimColor: pick(COLOR_SWATCHES.trimColor, rand),
    backgroundColor: pick(COLOR_SWATCHES.backgroundColor, rand),
  } as Portrait
}

/** Mixes a hex color toward black (amount < 0) or white (amount > 0). */
export function shade(hex: string, amount: number) {
  const n = parseInt(hex.slice(1), 16)
  const channels = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) =>
    Math.round(amount < 0 ? c * (1 + amount) : c + (255 - c) * amount)
  )
  return `#${channels.map((c) => c.toString(16).padStart(2, "0")).join("")}`
}

/** Perceived lightness 0–1, to pick readable details on any background. */
export function lightness(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255
}
