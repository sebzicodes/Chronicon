/**
 * Section accent colors: each part of the app (and each kind of content) has
 * its own hue so tiles and lobby sections are easy to tell apart. The colors
 * live in app/globals.css as `accent-{name}` classes that set `--sec` (the
 * accent) and `--sec-ink` (a readable version for icons and text); the
 * `sec-*` helper classes there use them.
 */
export type Accent =
  "ember" | "gold" | "moss" | "teal" | "sky" | "indigo" | "arcane" | "rose"

export function accentClass(accent: Accent | undefined) {
  return accent ? `accent-${accent}` : undefined
}

/** One color per kind of content, shared by Libraries, Browse and the lobby. */
export const CONTENT_ACCENTS = {
  dungeons: "ember",
  items: "gold",
  creatures: "moss",
  npcs: "teal",
  maps: "sky",
  characters: "indigo",
  lore: "arcane",
  backstories: "rose",
} as const satisfies Record<string, Accent>
