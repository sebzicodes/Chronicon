"use client"

import { useEffect, useState } from "react"
import {
  collection,
  onSnapshot,
  query,
  where,
  type Timestamp,
} from "firebase/firestore"

import { RarityTag, rarityGlowClass } from "@/components/rarity"
import { SheetView } from "@/components/sheet-view"
import { VisibilityTag } from "@/components/visibility"
import { LORE_KINDS, readLoreEntry, type LoreEntry } from "@/lib/dungeon-lore"
import { readDetails, sheetSummary, type Sheet } from "@/lib/entities"
import { db } from "@/lib/firebase"
import { pickItemFields, type Item } from "@/lib/items"
import { isSystemId, type SystemId } from "@/lib/systems"
import { cn } from "@/lib/utils"
import { isWorldId, type WorldId } from "@/lib/worlds"

type Shared<T> = { key: string; docs: (T & { id: string })[] }

type EntityCopy = {
  name: string
  system: SystemId
  sheet: Sheet
  world?: WorldId
  details: Record<string, string>
  visibility: unknown
}

/**
 * Live list of a dungeon subcollection's shared (link or public) docs. The
 * `where` is required: firestore.rules only lets non-masters query docs
 * that aren't private.
 */
function useShared<T>(
  dungeonId: string,
  sub: "items" | "npcs" | "creatures" | "lore",
  read: (data: Record<string, unknown>) => T | null
) {
  const key = `${dungeonId}/${sub}`
  const [state, setState] = useState<Shared<T> | null>(null)

  useEffect(() => {
    const k = `${dungeonId}/${sub}`
    return onSnapshot(
      query(
        collection(db, "dungeons", dungeonId, sub),
        where("visibility", "in", ["link", "public"])
      ),
      (snapshot) => {
        const docs = snapshot.docs
          .map((d) => {
            const data = d.data()
            const value = read(data)
            return value
              ? {
                  ...value,
                  id: d.id,
                  createdAt: (data.createdAt as Timestamp | undefined) ?? null,
                }
              : null
          })
          .filter((d) => d !== null)
          .sort(
            (a, b) =>
              (a.createdAt?.toMillis() ?? Infinity) -
              (b.createdAt?.toMillis() ?? Infinity)
          )
        setState({ key: k, docs })
      },
      () => setState({ key: k, docs: [] })
    )
    // `read` is a stable module-level function at every call site.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dungeonId, sub])

  return state?.key === key ? state.docs : null
}

function readItem(data: Record<string, unknown>): Item | null {
  return {
    ...pickItemFields(data as Parameters<typeof pickItemFields>[0]),
    id: "",
  }
}

function readCopy(data: Record<string, unknown>): EntityCopy | null {
  if (!isSystemId(data.system) || !data.sheet) return null
  return {
    name: String(data.name ?? ""),
    system: data.system,
    sheet: data.sheet as Sheet,
    world: isWorldId(data.world) ? data.world : undefined,
    details: readDetails(data.details),
    visibility: data.visibility,
  }
}

function readLore(data: Record<string, unknown>): LoreEntry {
  return readLoreEntry("", data)
}

/**
 * What players and other viewers of a dungeon see of its content: only the
 * lore, backstories, items, NPCs and creatures the DM has set to Link or
 * Public. Renders
 * nothing if none are shared.
 */
export function DungeonSharedContent({ dungeonId }: { dungeonId: string }) {
  const items = useShared(dungeonId, "items", readItem)
  const npcs = useShared(dungeonId, "npcs", readCopy)
  const creatures = useShared(dungeonId, "creatures", readCopy)
  const lore = useShared(dungeonId, "lore", readLore)
  const [open, setOpen] = useState<string | null>(null)

  if (!items?.length && !npcs?.length && !creatures?.length && !lore?.length)
    return null

  return (
    <>
      {(["lore", "backstory"] as const).map((kind) => {
        const list = lore?.filter((entry) => entry.kind === kind) ?? []
        return list.length ? (
          <section
            key={kind}
            className="flex flex-col gap-3 rounded-xl border border-border bg-card p-6"
          >
            <h2 className="font-heading text-lg font-semibold">
              {LORE_KINDS[kind].title}
            </h2>
            <ul className="flex flex-col divide-y divide-border">
              {list.map((entry) => (
                <li key={entry.id} className="flex flex-col gap-1 py-3">
                  <p className="font-medium">{entry.title}</p>
                  <p className="text-sm whitespace-pre-wrap text-muted-foreground">
                    {entry.body}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ) : null
      })}

      {items?.length ? (
        <section className="flex flex-col gap-3 rounded-xl border border-border bg-card p-6">
          <h2 className="font-heading text-lg font-semibold">Items</h2>
          <ul className="flex flex-col gap-3">
            {items.map((item) => (
              <li
                key={item.id}
                className={cn(
                  "flex flex-col gap-1 rounded-xl border bg-card p-4",
                  rarityGlowClass(item.rarity)
                )}
              >
                <p className="font-medium">{item.name}</p>
                <p className="text-xs text-muted-foreground">
                  Durability {item.durability} · Strength {item.strength}
                </p>
                <div className="my-1">
                  <RarityTag value={item.rarity} />
                </div>
                <p className="text-sm whitespace-pre-wrap">
                  {item.description}
                </p>
                {item.effects ? (
                  <p className="text-sm whitespace-pre-wrap">
                    <span className="font-medium">Effects: </span>
                    {item.effects}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {[
        { title: "NPCs", kind: "npc" as const, list: npcs },
        { title: "Creatures", kind: "creature" as const, list: creatures },
      ].map(({ title, kind, list }) =>
        list?.length ? (
          <section
            key={kind}
            className="flex flex-col gap-3 rounded-xl border border-border bg-card p-6"
          >
            <h2 className="font-heading text-lg font-semibold">{title}</h2>
            <ul className="flex flex-col divide-y divide-border">
              {list.map((entry) => (
                <li key={entry.id} className="flex flex-col gap-3 py-3">
                  <button
                    type="button"
                    aria-expanded={open === entry.id}
                    onClick={() => setOpen(open === entry.id ? null : entry.id)}
                    className="text-left"
                  >
                    <p className="font-medium">{entry.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {sheetSummary(
                        kind,
                        entry.system,
                        entry.sheet,
                        entry.world
                      )}
                    </p>
                  </button>
                  {open === entry.id ? (
                    <div className="rounded-lg border border-border p-4">
                      <SheetView
                        kind={kind}
                        system={entry.system}
                        sheet={entry.sheet}
                        world={entry.world}
                        details={entry.details}
                      />
                    </div>
                  ) : null}
                  <div>
                    <VisibilityTag value={entry.visibility} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : null
      )}
    </>
  )
}
