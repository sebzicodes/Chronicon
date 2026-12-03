import type { CreativeThreatSheet } from "@/lib/narrative"
import type { StrictStatBlock } from "@/lib/srd5"

/**
 * One NPC or creature in a template, written into the dungeon's npcs /
 * creatures subcollection. `details` uses the world's detail field ids
 * (lib/worlds.ts): NPCs allegiance|faction|occupation + found, creatures
 * habitat + origin.
 */
export type TemplateEntity<Sheet> = {
  name: string
  details: Record<string, string>
  sheet: Sheet
}

export type TemplateLore = { title: string; body: string }

/** Everything a template adds besides its system and world. */
export type TemplateContent<Sheet> = {
  name: string
  /** One line for the template list. */
  tagline: string
  /** What the players know on arrival (shown to them). */
  playerIntro: string
  /** The DM's story, with secrets (DM only). */
  worldStory: string
  equipment: string
  powerSystem: string
  /** Built-in catalog ids (lib/item-catalog), added as copies. */
  itemIds: string[]
  npcs: TemplateEntity<Sheet>[]
  creatures: TemplateEntity<Sheet>[]
  /** World lore: places, history, rumors. */
  lore: TemplateLore[]
  /** Backstories, one per NPC (title = the NPC's name). */
  backstories: TemplateLore[]
}

export type StrictContent = TemplateContent<StrictStatBlock>
export type CreativeContent = TemplateContent<CreativeThreatSheet>
