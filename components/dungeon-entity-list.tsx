"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  updateDoc,
  type Timestamp,
} from "firebase/firestore"

import { selectClass } from "@/components/form-fields"
import { SheetView } from "@/components/sheet-view"
import { RevealButton, RevealTag } from "@/components/reveal"
import { VisibilityPicker, VisibilityTag } from "@/components/visibility"
import { readVisibility, type Visibility } from "@/lib/visibility"
import { Button, buttonVariants } from "@/components/ui/button"
import { useHighlight } from "@/hooks/use-highlight"
import { useLibrary } from "@/hooks/use-library"
import {
  ENTITY_KINDS,
  readDetails,
  sheetSummary,
  type Sheet,
} from "@/lib/entities"
import { keepDungeon } from "@/lib/dungeon-draft"
import { addEntityToDungeon } from "@/lib/entity-actions"
import { catalogSourceId, entityCatalog } from "@/lib/npc-catalog"
import { db } from "@/lib/firebase"
import { isSystemId, systemById, type SystemId } from "@/lib/systems"
import { cn } from "@/lib/utils"
import { WORLDS, byWorldFit, isWorldId, type WorldId } from "@/lib/worlds"

type Entry = {
  id: string
  name: string
  /** Older free-text entries have a description and no system/sheet. */
  description?: string
  system?: SystemId
  sheet?: Sheet
  world?: WorldId
  details: Record<string, string>
  visibility: Visibility
  revealed: boolean
  createdAt: Timestamp | null
}

/**
 * A dungeon's NPCs or creatures (`dungeons/{id}/npcs|creatures`), master
 * only. Entries are copies of library entities built on the dungeon's rule
 * system: add one from the library or create a new one for this dungeon.
 */
export function DungeonEntityList({
  uid,
  dungeonId,
  kind,
  system,
  world,
  emptyText,
  highlightId,
  bare = false,
}: {
  uid: string
  dungeonId: string
  kind: "npc" | "creature"
  system: SystemId | undefined
  /** The dungeon's world type: same-world entries are listed first. */
  world: WorldId | undefined
  emptyText: string
  /** Just created: outlined and scrolled into view. */
  highlightId?: string
  /** Inside the lobby's accordion: no card, no title (the header has it). */
  bare?: boolean
}) {
  const info = ENTITY_KINDS[kind]
  const [entries, setEntries] = useState<Entry[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const highlight = useHighlight(highlightId, entries !== null)

  const library = useLibrary(uid, info.collection)
  const compatible = library?.items.filter((e) => e.system === system) ?? []
  const [pick, setPick] = useState("")
  const [adding, setAdding] = useState(false)
  // Built-in NPCs / beasts, named for the chosen world (this dungeon's by
  // default; any world can be picked, only the rule system has to match).
  const [catalogWorld, setCatalogWorld] = useState<WorldId>(world ?? "medieval")
  const catalog = system ? entityCatalog(kind, system, catalogWorld) : []
  const [catalogPick, setCatalogPick] = useState("")

  useEffect(() => {
    return onSnapshot(
      collection(db, "dungeons", dungeonId, info.collection),
      (snapshot) => {
        const next = snapshot.docs.map((d) => {
          const data = d.data()
          return {
            id: d.id,
            name: String(data.name ?? ""),
            description: data.description as string | undefined,
            system: isSystemId(data.system) ? data.system : undefined,
            sheet: data.sheet as Sheet | undefined,
            world: isWorldId(data.world) ? data.world : undefined,
            details: readDetails(data.details),
            visibility: readVisibility(data.visibility),
            revealed: data.revealed === true,
            createdAt: (data.createdAt as Timestamp | undefined) ?? null,
          }
        })
        // Oldest first; pending server timestamps (null) sort last.
        next.sort(
          (a, b) =>
            (a.createdAt?.toMillis() ?? Infinity) -
            (b.createdAt?.toMillis() ?? Infinity)
        )
        setEntries(next)
      },
      (err) => setError(err.message)
    )
  }, [dungeonId, info.collection])

  async function onAdd() {
    const entity = compatible.find((e) => e.id === pick)
    if (!entity) return
    setAdding(true)
    setError(null)
    try {
      await addEntityToDungeon(kind, entity, dungeonId)
      await keepDungeon(dungeonId)
      setPick("")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
    } finally {
      setAdding(false)
    }
  }

  async function onAddFromCatalog() {
    const entity = catalog.find((e) => e.id === catalogPick)
    if (!entity) return
    setAdding(true)
    setError(null)
    try {
      await addEntityToDungeon(
        kind,
        {
          ...entity,
          id: catalogSourceId(entity.id),
          visibility: "private",
        },
        dungeonId
      )
      await keepDungeon(dungeonId)
      setCatalogPick("")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
    } finally {
      setAdding(false)
    }
  }

  async function onRemove(entry: Entry) {
    if (!window.confirm(`Remove ${entry.name} from this dungeon?`)) return
    try {
      await deleteDoc(doc(db, "dungeons", dungeonId, info.collection, entry.id))
      await keepDungeon(dungeonId)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
    }
  }

  const singular = info.singularLower

  return (
    <section
      id={bare ? undefined : info.collection}
      className={
        bare
          ? "flex flex-col gap-4"
          : "flex scroll-mt-6 flex-col gap-4 rounded-xl border border-border bg-card p-6"
      }
    >
      <div
        className={cn(
          "flex items-center gap-2",
          bare ? "justify-end" : "justify-between"
        )}
      >
        {bare ? null : (
          <h2 className="font-heading text-lg font-semibold">{info.plural}</h2>
        )}
        {system ? (
          <Link
            href={`/libraries/${info.collection}/new?system=${system}&dungeon=${dungeonId}`}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Create {singular}
          </Link>
        ) : null}
      </div>

      {!system ? (
        <p className="text-sm text-muted-foreground">
          Choose a rule system for this dungeon to add {info.pluralLower}.
        </p>
      ) : library && compatible.length > 0 ? (
        <div className="flex gap-2">
          <select
            aria-label={`Add ${singular} from your library`}
            value={pick}
            onChange={(e) => setPick(e.target.value)}
            className={selectClass}
          >
            <option value="">From your library…</option>
            {byWorldFit(compatible, world).map(({ item: e, label }) => (
              <option key={e.id} value={e.id}>
                {label}
              </option>
            ))}
          </select>
          <Button onClick={onAdd} disabled={!pick || adding}>
            Add
          </Button>
        </div>
      ) : library ? (
        <p className="text-xs text-muted-foreground">
          No {systemById(system)?.label} {info.pluralLower} in your library yet.
        </p>
      ) : null}

      {catalog.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          <select
            aria-label="World for ready-made entries"
            value={catalogWorld}
            onChange={(e) => {
              setCatalogWorld(e.target.value as WorldId)
              setCatalogPick("")
            }}
            className={cn(selectClass, "w-auto")}
          >
            {WORLDS.map((w) => (
              <option key={w.id} value={w.id}>
                {w.label}
                {w.id === world ? " (this dungeon)" : ""}
              </option>
            ))}
          </select>
          <select
            aria-label={`Add a ready-made ${singular}`}
            value={catalogPick}
            onChange={(e) => setCatalogPick(e.target.value)}
            className={cn(selectClass, "w-auto min-w-0 flex-1 basis-48")}
          >
            <option value="">
              Ready-made {info.pluralLower} ({catalog.length})…
            </option>
            {catalog.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name} · {e.role}
              </option>
            ))}
          </select>
          <Button onClick={onAddFromCatalog} disabled={!catalogPick || adding}>
            Add
          </Button>
        </div>
      ) : null}

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      {entries === null ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : entries.length === 0 ? (
        <p className="text-sm text-muted-foreground">{emptyText}</p>
      ) : (
        <ul className="slot-list">
          {entries.map((entry) => {
            const hasSheet = entry.system && entry.sheet
            const isOpen = open === entry.id
            return (
              <li
                key={entry.id}
                ref={highlight.ref(entry.id)}
                className={cn(
                  "-mx-2 flex flex-col gap-3 rounded-lg px-2 py-3",
                  highlight.is(entry.id) && "ring-2 ring-primary"
                )}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                  <button
                    type="button"
                    disabled={!hasSheet}
                    aria-expanded={hasSheet ? isOpen : undefined}
                    onClick={() => setOpen(isOpen ? null : entry.id)}
                    className="min-w-0 text-left"
                  >
                    <p className="font-medium">{entry.name}</p>
                    <p className="mt-0.5 text-sm whitespace-pre-wrap text-muted-foreground">
                      {hasSheet
                        ? sheetSummary(
                            kind,
                            entry.system!,
                            entry.sheet!,
                            entry.world
                          )
                        : entry.description}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <RevealTag revealed={entry.revealed} />
                      <VisibilityTag value={entry.visibility} />
                    </div>
                  </button>
                  <div className="flex flex-wrap gap-1 sm:shrink-0 sm:justify-end">
                    <RevealButton
                      dungeonId={dungeonId}
                      sub={info.collection as "npcs" | "creatures"}
                      id={entry.id}
                      revealed={entry.revealed}
                    />
                    {hasSheet ? (
                      <Link
                        href={`/dungeons/${dungeonId}/edit/${info.collection}/${entry.id}`}
                        className={buttonVariants({
                          variant: "outline",
                          size: "sm",
                        })}
                      >
                        Edit
                      </Link>
                    ) : null}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onRemove(entry)}
                    >
                      Remove
                    </Button>
                  </div>
                </div>
                {hasSheet && isOpen ? (
                  <div className="flex flex-col gap-4 rounded-lg border border-border p-4">
                    <div className="flex flex-col gap-1.5">
                      <p className="text-sm font-medium">
                        Who can see this {singular}
                      </p>
                      <VisibilityPicker
                        value={entry.visibility}
                        extraNote="Privacy is about sharing outside your table. To show it to your players, use Reveal."
                        onChange={(visibility) =>
                          updateDoc(
                            doc(
                              db,
                              "dungeons",
                              dungeonId,
                              info.collection,
                              entry.id
                            ),
                            { visibility }
                          )
                            .then(() => keepDungeon(dungeonId))
                            .catch((err) =>
                              setError(
                                err instanceof Error
                                  ? err.message
                                  : "Something went wrong."
                              )
                            )
                        }
                      />
                    </div>
                    <SheetView
                      kind={kind}
                      system={entry.system!}
                      sheet={entry.sheet!}
                      world={entry.world}
                      details={entry.details}
                    />
                  </div>
                ) : null}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
