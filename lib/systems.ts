// The rule systems a dungeon, character, NPC or creature is built on. Stored
// as `system` on each doc (see documentation/firestore-schema.md); ids must
// stay stable. Legal reasoning for what each system may contain lives in
// documentation/game-systems.md: read it before adding rules content.

export type SystemId = "strict" | "creative"

export type GameSystem = {
  id: SystemId
  label: string
  /** Short engine name shown next to the label. */
  engine: string
  description: string
}

export const SYSTEMS: GameSystem[] = [
  {
    id: "strict",
    label: "Strict",
    engine: "5E SRD",
    description:
      "Crunchy, by-the-numbers play built on the fifth edition System Reference Document: six ability scores, classes, levels, proficiency, armor class and challenge ratings. Different dice for different situations.",
  },
  {
    id: "creative",
    label: "Creative",
    engine: "2d6 moves",
    description:
      "Story first. Every roll is 2d6 + a stat: 10+ you do it, 7–9 you do it at a cost, 6 or less the story turns against you. Light sheets, playbooks and moves, and the DM steers more.",
  },
]

/** Shown disabled until custom systems exist. */
export const SYSTEM_CREATE_NEW = {
  id: "create-new",
  label: "Create your own system",
  description: "Build your own rules. Coming soon.",
  disabled: true,
}

export const SYSTEM_IDS = SYSTEMS.map((system) => system.id)

export function systemById(id: string | null | undefined) {
  return SYSTEMS.find((system) => system.id === id)
}

export function isSystemId(id: unknown): id is SystemId {
  return typeof id === "string" && (SYSTEM_IDS as string[]).includes(id)
}

/** "Strict · 5E SRD" */
export function systemTag(id: string | null | undefined) {
  const system = systemById(id)
  return system ? `${system.label} · ${system.engine}` : null
}

/**
 * Required attribution for SRD content (CC BY 4.0, section 3(a)). Shown
 * anywhere strict-mode rules are presented and on /licenses. Wording is
 * the one Wizards of the Coast asks for; keep it verbatim.
 */
export const SRD_ATTRIBUTION =
  "This work includes material from the System Reference Document 5.2 (“SRD 5.2”) by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode."
