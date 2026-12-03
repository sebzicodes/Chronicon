import type { EntityKind } from "@/lib/entities"
import type { SystemId } from "@/lib/systems"

import { creativeCharacterBuilder } from "./creative-character"
import { creativeThreatBuilder } from "./creative-threat"
import { strictCharacterBuilder } from "./strict-character"
import { strictStatBlockBuilder } from "./strict-statblock"
import type { AnyBuilder } from "./types"

/** The builder (wizard steps + stored sheet) for a kind under a system. */
export function builderFor(kind: EntityKind, system: SystemId): AnyBuilder {
  if (system === "strict") {
    return kind === "character"
      ? strictCharacterBuilder
      : strictStatBlockBuilder
  }
  return kind === "character" ? creativeCharacterBuilder : creativeThreatBuilder
}
