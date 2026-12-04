// Creates a complete dungeon from a template (lib/dungeon-templates) in one
// go: the dungeon doc, then its items, maps, NPCs, creatures, lore and
// backstories. Everything starts private; the DM shares what they want from
// the lobby.

import type { User } from "firebase/auth"
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  writeBatch,
} from "firebase/firestore"

import { catalogItemFields } from "@/components/item-catalog-picker"
import {
  templateItems,
  templateMaps,
  type DungeonTemplate,
  type TemplateEntity,
} from "@/lib/dungeon-templates"
import type { OwnedEntity } from "@/hooks/use-library"
import { addEntityToDungeon, setPartyCharacter } from "@/lib/entity-actions"
import { writeNotes } from "@/lib/dungeon-notes"
import { db } from "@/lib/firebase"
import { mapCopyFields } from "@/lib/maps"
import { withTimeout } from "@/lib/save"

/** Stored as `sourceId` on NPC/creature copies that came from a template. */
export const TEMPLATE_SOURCE_ID = "template"

/**
 * Writes the dungeon and returns its id. `dungeonId` is reserved by the
 * caller before the first attempt and reused on retry, so a retry after a
 * timeout overwrites the same docs instead of creating a second dungeon.
 */
export async function createDungeonFromTemplate(
  user: User,
  template: DungeonTemplate,
  dungeonId: string,
  forEntity?: OwnedEntity
) {
  const ref = doc(db, "dungeons", dungeonId)

  // The dungeon must exist before its subcollections: their rules read it.
  await withTimeout(
    setDoc(ref, {
      name: template.name,
      type: template.world,
      system: template.system,
      playerIntro: template.playerIntro,
      equipment: template.equipment,
      visibility: "private",
      // A preview until edited or joined (lib/dungeon-draft.ts).
      draft: true,
      template: template.id,
      master: user.uid,
      players: [],
      createdAt: serverTimestamp(),
    })
  )

  // The DM-only story and rules (lib/dungeon-notes.ts).
  await withTimeout(
    writeNotes(dungeonId, {
      worldStory: template.worldStory,
      powerSystem: template.powerSystem,
    })
  )

  // Stable ids per template entry, so a retry overwrites instead of adding.
  const batch = writeBatch(db)
  const sub = (name: string, id: string) =>
    doc(db, "dungeons", dungeonId, name, id)

  templateItems(template).forEach((item, i) =>
    batch.set(sub("items", `template-${i}`), {
      ...catalogItemFields(item),
      createdAt: serverTimestamp(),
    })
  )

  // World map, regions, then every town and place to explore.
  templateMaps(template).forEach((map, i) =>
    batch.set(sub("maps", `template-${i}`), {
      ...mapCopyFields(map),
      visibility: "private",
      sourceId: TEMPLATE_SOURCE_ID,
      createdAt: serverTimestamp(),
    })
  )

  const entities: [string, TemplateEntity<object>[]][] = [
    ["npcs", template.npcs],
    ["creatures", template.creatures],
  ]
  for (const [name, list] of entities) {
    list.forEach((entity, i) =>
      batch.set(sub(name, `template-${i}`), {
        name: entity.name,
        system: template.system,
        world: template.world,
        details: entity.details,
        sheet: entity.sheet,
        visibility: "private",
        sourceId: TEMPLATE_SOURCE_ID,
        createdAt: serverTimestamp(),
      })
    )
  }

  const lore = [
    ...template.lore.map((entry) => ({ ...entry, kind: "lore" })),
    ...template.backstories.map((entry) => ({ ...entry, kind: "backstory" })),
  ]
  lore.forEach((entry, i) =>
    batch.set(sub("lore", `template-${i}`), {
      kind: entry.kind,
      title: entry.title,
      body: entry.body,
      visibility: "private",
      createdAt: serverTimestamp(),
    })
  )

  // A retry after a timed-out commit that actually went through: the
  // batch is atomic, so one doc existing means all of them do (and NPC /
  // creature copies can't be overwritten under firestore.rules).
  const done = await withTimeout(getDoc(sub("lore", "template-0")))
  if (!done.exists()) await withTimeout(batch.commit())

  // Picking a dungeon for a library entry: bring it along, as the wizard's
  // "Create a dungeon for …" does.
  if (forEntity) {
    const { info, entity } = forEntity
    if (info.kind === "character") {
      await withTimeout(setPartyCharacter(user, entity, dungeonId))
    } else {
      await withTimeout(
        addEntityToDungeon(info.kind, entity, dungeonId, `library-${entity.id}`)
      )
    }
  }

  return dungeonId
}
