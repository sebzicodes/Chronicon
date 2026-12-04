"use client"

import { useEffect, useState } from "react"
import {
  and,
  collection,
  or,
  onSnapshot,
  query,
  where,
  type Timestamp,
} from "firebase/firestore"

import { RarityTag, rarityGlowClass } from "@/components/rarity"
import { NewRevealTag } from "@/components/reveal"
import { LORE_KINDS, readLoreEntry, type LoreEntry } from "@/lib/dungeon-lore"
import { readDetails, type Sheet } from "@/lib/entities"
import { db } from "@/lib/firebase"
import {
  ITEM_KINDS,
  itemFieldLabels,
  pickItemFields,
  type Item,
} from "@/lib/items"
import { isSystemId, type SystemId } from "@/lib/systems"
import { cn } from "@/lib/utils"
import { isWorldId, type WorldId } from "@/lib/worlds"

type SharedDoc<T> = T & {
  id: string
  revealedAt: Timestamp | null
}
type Shared<T> = { key: string; docs: SharedDoc<T>[] }

/**
 * "revealed": a player's view, the entries the DM revealed to the table.
 * "shared": someone viewing a shared dungeon they haven't joined, who sees
 * only what's shared by Link/Public.
 */
export type SharedMode = "revealed" | "shared"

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
  read: (data: Record<string, unknown>) => T | null,
  mode: SharedMode
) {
  const key = `${dungeonId}/${sub}/${mode}`
  const [state, setState] = useState<Shared<T> | null>(null)

  useEffect(() => {
    const k = `${dungeonId}/${sub}/${mode}`
    // The `where` is what firestore.rules check: players may query revealed
    // entries; other viewers only shared ones.
    return onSnapshot(
      mode === "revealed"
        ? query(
            collection(db, "dungeons", dungeonId, sub),
            where("revealed", "==", true)
          )
        : // Link ones, or Public ones once listed (firestore.rules).
          query(
            collection(db, "dungeons", dungeonId, sub),
            or(
              where("visibility", "==", "link"),
              and(
                where("visibility", "==", "public"),
                where("listed", "==", true)
              )
            )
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
                  revealedAt:
                    (data.revealedAt as Timestamp | undefined) ?? null,
                }
              : null
          })
          .filter((d) => d !== null)
          // Newest reveals first (players' view), else oldest first.
          .sort((a, b) =>
            mode === "revealed"
              ? (b.revealedAt?.toMillis() ?? Infinity) -
                (a.revealedAt?.toMillis() ?? Infinity)
              : (a.createdAt?.toMillis() ?? Infinity) -
                (b.createdAt?.toMillis() ?? Infinity)
          )
        setState({ key: k, docs })
      },
      () => setState({ key: k, docs: [] })
    )
    // `read` is a stable module-level function at every call site.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dungeonId, sub, mode])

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

/** The free-text description every stat block and threat sheet has. */
function sheetDescription(sheet: Sheet) {
  const value = (sheet as { description?: unknown }).description
  return typeof value === "string" ? value : ""
}

/**
 * What players see of a dungeon's items: only the ones the DM has revealed
 * (Reveal in the lobby). Shown in the lobby's "What you have" section.
 */
export function SharedItems({
  dungeonId,
  mode,
}: {
  dungeonId: string
  mode: SharedMode
}) {
  const items = useShared(dungeonId, "items", readItem, mode)
  if (items === null)
    return <p className="text-sm text-muted-foreground">Loading…</p>
  if (items.length === 0)
    return (
      <p className="text-sm text-muted-foreground">
        No items revealed yet. Your DM will hand them out as you find them.
      </p>
    )
  return (
    <div className="flex flex-col gap-4">
      {ITEM_KINDS.map((kind) => {
        const list = items.filter((item) => item.kind === kind.id)
        if (!list.length) return null
        return (
          <div key={kind.id} className="flex flex-col gap-2">
            <h4 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              {kind.plural}
            </h4>
            <ul className="flex flex-col gap-3">
              {list.map((item) => (
                <li
                  key={item.id}
                  className={cn(
                    "flex flex-col gap-1 rounded-xl border bg-card p-4",
                    rarityGlowClass(item.rarity)
                  )}
                >
                  <p className="flex items-center gap-2 font-medium">
                    {item.name}
                    <NewRevealTag revealedAt={item.revealedAt} />
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {itemFieldLabels(item.kind, item.category).durability}{" "}
                    {item.durability}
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
          </div>
        )
      })}
    </div>
  )
}

/**
 * What the players' characters know: only the lore, backstories, NPCs and
 * creatures the DM has revealed (Reveal in the lobby). Everything else
 * stays with the DM. Shown in the lobby's "What you know" section.
 */
export function SharedKnowledge({
  dungeonId,
  mode,
}: {
  dungeonId: string
  mode: SharedMode
}) {
  const lore = useShared(dungeonId, "lore", readLore, mode)
  const npcs = useShared(dungeonId, "npcs", readCopy, mode)
  const creatures = useShared(dungeonId, "creatures", readCopy, mode)
  if (lore === null || npcs === null || creatures === null)
    return <p className="text-sm text-muted-foreground">Loading…</p>
  if (!lore.length && !npcs.length && !creatures.length)
    return (
      <p className="text-sm text-muted-foreground">
        Nothing yet. As your characters learn about this world, your DM will
        reveal it here.
      </p>
    )

  return (
    <div className="flex flex-col gap-5">
      {(["lore", "backstory"] as const).map((kind) => {
        const list = lore.filter((entry) => entry.kind === kind)
        return list.length ? (
          <div key={kind}>
            <h3 className="text-sm font-semibold">{LORE_KINDS[kind].title}</h3>
            <ul className="flex flex-col divide-y divide-border">
              {list.map((entry) => (
                <li key={entry.id} className="flex flex-col gap-1 py-3">
                  <p className="flex items-center gap-2 font-medium">
                    {entry.title}
                    <NewRevealTag revealedAt={entry.revealedAt} />
                  </p>
                  <p className="text-sm whitespace-pre-wrap text-muted-foreground">
                    {entry.body}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ) : null
      })}

      {[
        { title: "People you've met", kind: "npc" as const, list: npcs },
        {
          title: "Creatures you know of",
          kind: "creature" as const,
          list: creatures,
        },
      ].map(({ title, kind, list }) =>
        list.length ? (
          <div key={kind}>
            <h3 className="text-sm font-semibold">{title}</h3>
            <ul className="flex flex-col divide-y divide-border">
              {list.map((entry) => (
                <li key={entry.id} className="flex flex-col gap-1 py-3">
                  <p className="flex items-center gap-2 font-medium">
                    {entry.name}
                    <NewRevealTag revealedAt={entry.revealedAt} />
                  </p>
                  {/* Players learn who they are, not their stats. */}
                  {sheetDescription(entry.sheet) ? (
                    <p className="text-sm whitespace-pre-wrap text-muted-foreground">
                      {sheetDescription(entry.sheet)}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        ) : null
      )}
    </div>
  )
}
