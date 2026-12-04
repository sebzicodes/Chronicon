"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  updateDoc,
  where,
} from "firebase/firestore"

import { RevealButton, RevealTag } from "@/components/reveal"
import { Button, buttonVariants } from "@/components/ui/button"
import { VisibilityPicker, VisibilityTag } from "@/components/visibility"
import { useHighlight } from "@/hooks/use-highlight"
import {
  LORE_KINDS,
  readLoreEntry,
  type LoreEntry,
  type LoreKind,
} from "@/lib/dungeon-lore"
import { keepDungeon } from "@/lib/dungeon-draft"
import { db } from "@/lib/firebase"
import { cn } from "@/lib/utils"

/**
 * A dungeon's lore or backstories (`dungeons/{id}/lore`, one kind), master
 * only. Tap an entry to read it in full, change who can see it, edit or
 * delete it. "New" opens the full-screen form, which comes back here.
 */
export function DungeonLorePanel({
  dungeonId,
  kind,
  highlightId,
  bare = false,
}: {
  dungeonId: string
  kind: LoreKind
  /** Just created or edited: outlined and scrolled into view. */
  highlightId?: string
  /** Inside the lobby's accordion: no card, no title (the header has it). */
  bare?: boolean
}) {
  const info = LORE_KINDS[kind]
  const [entries, setEntries] = useState<LoreEntry[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [open, setOpen] = useState<string | null>(highlightId ?? null)
  const highlight = useHighlight(highlightId, entries !== null)

  useEffect(() => {
    return onSnapshot(
      query(
        collection(db, "dungeons", dungeonId, "lore"),
        where("kind", "==", kind)
      ),
      (snapshot) => {
        const next = snapshot.docs.map((d) => readLoreEntry(d.id, d.data()))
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
  }, [dungeonId, kind])

  async function onDelete(entry: LoreEntry) {
    if (!window.confirm(`Delete “${entry.title}”?`)) return
    try {
      await deleteDoc(doc(db, "dungeons", dungeonId, "lore", entry.id))
      await keepDungeon(dungeonId)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
    }
  }

  const base = `/dungeons/${dungeonId}/lore/new`

  return (
    <section
      id={bare ? undefined : kind}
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
          <h2 className="font-heading text-lg font-semibold">{info.title}</h2>
        )}
        <Link
          href={`${base}?kind=${kind}`}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          New {info.singular}
        </Link>
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      {entries === null ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : entries.length === 0 ? (
        <p className="text-sm text-muted-foreground">{info.empty}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {entries.map((entry) => {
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
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : entry.id)}
                  className="min-w-0 text-left"
                >
                  <p className="font-medium">{entry.title}</p>
                  <p
                    className={cn(
                      "mt-0.5 text-sm whitespace-pre-wrap text-muted-foreground",
                      !isOpen && "line-clamp-2"
                    )}
                  >
                    {entry.body}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    <RevealTag revealed={entry.revealed} />
                    <VisibilityTag value={entry.visibility} />
                  </div>
                </button>
                <div className="flex gap-2">
                  <RevealButton
                    dungeonId={dungeonId}
                    sub="lore"
                    id={entry.id}
                    revealed={entry.revealed}
                  />
                </div>
                {isOpen ? (
                  <div className="flex flex-col gap-4 rounded-lg border border-border p-4">
                    <div className="flex flex-col gap-1.5">
                      <p className="text-sm font-medium">
                        Who can see this {info.singular}
                      </p>
                      <VisibilityPicker
                        value={entry.visibility}
                        extraNote="Privacy is about sharing outside your table. To show it to your players, use Reveal."
                        onChange={(visibility) =>
                          updateDoc(
                            doc(db, "dungeons", dungeonId, "lore", entry.id),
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
                    <div className="flex gap-2">
                      <Link
                        href={`${base}?edit=${entry.id}`}
                        className={buttonVariants({
                          variant: "outline",
                          size: "sm",
                        })}
                      >
                        Edit
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDelete(entry)}
                      >
                        Delete
                      </Button>
                    </div>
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
