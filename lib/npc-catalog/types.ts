import type { CreativeThreatSheet } from "@/lib/narrative"
import type { StrictStatBlock } from "@/lib/srd5"

/**
 * One value per world type, in this order: medieval, post-apocalyptic,
 * modern day, future civilization, Type II civilization.
 */
export type PerWorld = [string, string, string, string, string]

/** [str, dex, con, int, wis, cha] */
type Scores = [number, number, number, number, number, number]

export type CatalogEntityDef = {
  /** Stable id, stored as `sourceId: "catalog:{id}"` on dungeon copies. */
  id: string
  /** The name it loads with in each world. */
  names: PerWorld
  /** What it is in each world ("Innkeeper", "Bar owner"…). */
  roles: PerWorld
  /** World-neutral description, shown after the role. */
  description: string
  /** Strict (5E SRD) stat block, minus description. */
  strict: Omit<StrictStatBlock, "abilities" | "description"> & {
    abilities: Scores
  }
  /** Creative (2d6) threat, minus role and description. */
  creative: Omit<CreativeThreatSheet, "role" | "description">
}
