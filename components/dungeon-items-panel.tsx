"use client"

import { useEffect, useState } from "react"
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
  type Timestamp,
} from "firebase/firestore"

import { ItemsEditor } from "@/components/items-editor"
import { RevealButton, RevealTag } from "@/components/reveal"
import { ITEM_VISIBILITY_NOTE } from "@/components/visibility"
import { keepDungeon } from "@/lib/dungeon-draft"
import { db } from "@/lib/firebase"
import { pickItemFields, type Item, type ItemFields } from "@/lib/items"
import type { WorldId } from "@/lib/worlds"

/**
 * The dungeon dashboard's Items section: the shared ItemsEditor, backed live
 * by the `dungeons/{id}/items` subcollection (master-only, see
 * firestore.rules).
 */
export function DungeonItemsPanel({
  dungeonId,
  world,
  bare = false,
}: {
  dungeonId: string
  /** The dungeon's type, for the catalog. */
  world: WorldId | undefined
  /** Inside the lobby's accordion: no card, no title (the header has it). */
  bare?: boolean
}) {
  const [items, setItems] = useState<Item[] | null>(null)
  // Which items are revealed to the players (id → revealed).
  const [revealed, setRevealedMap] = useState<Record<string, boolean>>({})
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    return onSnapshot(
      collection(db, "dungeons", dungeonId, "items"),
      (snapshot) => {
        const docs = snapshot.docs.map((d) => ({
          id: d.id,
          data: d.data() as ItemFields & { createdAt: Timestamp | null },
        }))
        // Oldest first; pending server timestamps (null) sort last.
        docs.sort(
          (a, b) =>
            (a.data.createdAt?.toMillis() ?? Infinity) -
            (b.data.createdAt?.toMillis() ?? Infinity)
        )
        setItems(docs.map(({ id, data }) => ({ ...pickItemFields(data), id })))
        setRevealedMap(
          Object.fromEntries(
            snapshot.docs.map((d) => [d.id, d.data().revealed === true])
          )
        )
      },
      (err) => setLoadError(err.message)
    )
  }, [dungeonId])

  async function onSave(item: ItemFields, id: string | undefined) {
    if (id) {
      // Unlisted until it's checked again (lib/moderation).
      await updateDoc(doc(db, "dungeons", dungeonId, "items", id), {
        ...item,
        listed: false,
      })
    } else {
      await addDoc(collection(db, "dungeons", dungeonId, "items"), {
        ...item,
        createdAt: serverTimestamp(),
      })
    }
    await keepDungeon(dungeonId)
  }

  async function onRemove(id: string) {
    await deleteDoc(doc(db, "dungeons", dungeonId, "items", id))
    await keepDungeon(dungeonId)
  }

  return (
    <section
      className={
        bare
          ? "flex flex-col gap-4"
          : "flex flex-col gap-4 rounded-xl border border-border bg-card p-6"
      }
    >
      <div>
        {bare ? null : (
          <h2 className="font-heading text-lg font-semibold">Items</h2>
        )}
        <p className="mt-1 text-xs text-muted-foreground">
          Tap an item to edit or remove it.
        </p>
      </div>
      {loadError ? (
        <p className="text-sm text-destructive">{loadError}</p>
      ) : items === null ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <ItemsEditor
          items={items}
          onSave={onSave}
          onRemove={onRemove}
          visibilityNote={ITEM_VISIBILITY_NOTE}
          catalog={{ world }}
          extraTags={(item) => <RevealTag revealed={!!revealed[item.id]} />}
          extraActions={(item) => (
            <RevealButton
              dungeonId={dungeonId}
              sub="items"
              id={item.id}
              revealed={!!revealed[item.id]}
            />
          )}
        />
      )}
    </section>
  )
}
