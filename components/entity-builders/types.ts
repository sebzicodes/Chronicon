import type { ReactNode } from "react"

import type { EntityKind, Sheet } from "@/lib/entities"

/** One wizard step for a system-specific builder. */
export type StepDef<D> = {
  id: string
  title: string
  hint: string
  render: (draft: D, set: (patch: Partial<D>) => void) => ReactNode
  /** Error message if the step can't be left yet. */
  validate?: (draft: D) => string | null
}

/**
 * The steps that build one kind of entity for one rule system. `D` is the
 * in-progress draft; `toSheet` turns a finished draft into what's stored.
 */
export type Builder<D> = {
  initial: (kind: EntityKind) => D
  steps: (kind: EntityKind) => StepDef<D>[]
  toSheet: (draft: D, kind: EntityKind) => Sheet
}

// The wizard holds drafts of any builder, so it works with this erased type.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyBuilder = Builder<any>
