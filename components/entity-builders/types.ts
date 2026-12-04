import type { ReactNode } from "react"

import type { EntityKind, Sheet } from "@/lib/entities"
import type { WorldId, WorldNames } from "@/lib/worlds"

/** What the wizard knows outside the builder's draft, for steps that need it. */
export type StepContext = {
  /** The name from the wizard's Name step (trimmed). */
  name: string
  world: WorldId | undefined
  /** The signed-in user. */
  uid: string
}

/** One wizard step for a system-specific builder. */
export type StepDef<D> = {
  /**
   * Must not clash with the wizard's own step ids: "system", "kind",
   * "world", "name", "world-details", "review".
   */
  id: string
  title: string
  hint: string
  render: (
    draft: D,
    set: (patch: Partial<D>) => void,
    context: StepContext
  ) => ReactNode
  /** Error message if the step can't be left yet. */
  validate?: (draft: D) => string | null
}

/**
 * The steps that build one kind of entity for one rule system. `D` is the
 * in-progress draft; `toSheet` turns a finished draft into what's stored.
 */
export type Builder<D> = {
  initial: (kind: EntityKind) => D
  /** Mechanics come from the system; labels come from the world. */
  steps: (kind: EntityKind, names: WorldNames) => StepDef<D>[]
  toSheet: (draft: D, kind: EntityKind) => Sheet
}

// The wizard holds drafts of any builder, so it works with this erased type.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyBuilder = Builder<any>
