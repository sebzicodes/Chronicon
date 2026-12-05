"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import type { User } from "firebase/auth"
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore"

import { Tag, selectClass } from "@/components/form-fields"
import { Button, buttonVariants } from "@/components/ui/button"
import { VisibilityControl } from "@/components/visibility"
import { ReportButton } from "@/components/report-button"
import { SaveCopy } from "@/components/save-copy"
import { useDungeonRefs } from "@/hooks/use-library"
import { LORE_KINDS } from "@/lib/dungeon-lore"
import { keepDungeon } from "@/lib/dungeon-draft"
import { db } from "@/lib/firebase"
import {
  LIBRARY_LORE,
  readLibraryLore,
  type LibraryLoreEntry,
  type LibraryLoreKind,
} from "@/lib/library-lore"

/**
 * One library lore entry or backstory: the full text, privacy (with Copy
 * link), Edit, Delete, and adding a copy to a dungeon the user runs. Others
 * see it read-only when it's shared by link or public.
 */
export function LibraryLoreDetail({
  user,
  kind,
  id,
}: {
  user: User
  kind: LibraryLoreKind
  id: string
}) {
  const router = useRouter()
  const info = LORE_KINDS[kind]
  const { href } = LIBRARY_LORE[kind]
  const [entry, setEntry] = useState<LibraryLoreEntry | null>(null)
  const [missing, setMissing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    return onSnapshot(
      doc(db, "lore", id),
      (snapshot) => {
        const data = snapshot.data()
        const next = data ? readLibraryLore(snapshot.id, data) : null
        const found = next?.kind === kind ? next : null
        setEntry(found)
        setMissing(!found)
      },
      // Someone else's private entry (or deleted): the rules deny the read.
      () => setMissing(true)
    )
  }, [id, kind])

  async function onDelete() {
    if (!entry) return
    if (
      !window.confirm(
        `Delete “${entry.title}”? Copies already in your dungeons stay there.`
      )
    )
      return
    try {
      await deleteDoc(doc(db, "lore", id))
      router.replace(href)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
    }
  }

  if (missing) {
    return (
      <p className="text-muted-foreground">
        That {info.singular} doesn&apos;t exist, or it&apos;s private.
      </p>
    )
  }
  if (!entry) return <p className="text-sm text-muted-foreground">Loading…</p>

  const isOwner = entry.owner === user.uid

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <article
        className={`sec-section sec-top flex flex-col gap-5 self-start rounded-xl border border-border bg-card p-5 sm:p-6 ${kind === "lore" ? "accent-arcane" : "accent-rose"}`}
      >
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-heading text-2xl font-semibold text-balance">
              {entry.title}
            </h1>
            {isOwner ? null : (
              <div className="mt-2">
                <Tag>Shared with you</Tag>
              </div>
            )}
          </div>
          {isOwner ? (
            <div className="flex gap-2">
              <Link
                href={`${href}/new?edit=${id}`}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                Edit
              </Link>
              <Button variant="ghost" size="sm" onClick={onDelete}>
                Delete
              </Button>
            </div>
          ) : null}
        </header>

        <p className="whitespace-pre-wrap">{entry.body}</p>

        {isOwner ? (
          <div className="border-t border-border pt-5">
            <VisibilityControl
              value={entry.visibility}
              shareUrl={`${href}/${id}`}
              docPath={`lore/${id}`}
              withRating
              onChange={(visibility) =>
                updateDoc(doc(db, "lore", id), { visibility })
              }
            />
          </div>
        ) : null}
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
      </article>

      {isOwner ? (
        <AddToDungeon user={user} entry={entry} />
      ) : (
        <div className="flex flex-col gap-2">
          <SaveCopy
            uid={user.uid}
            owner={entry.owner}
            collectionName="lore"
            fields={{
              kind: entry.kind,
              title: entry.title,
              body: entry.body,
              rating: entry.rating,
            }}
            hrefBase={href}
          />
          <ReportButton kind="content" path={`lore/${id}`} />
        </div>
      )}
    </div>
  )
}

/** Copies the entry (as private) into one of the dungeons the user runs. */
function AddToDungeon({
  user,
  entry,
}: {
  user: User
  entry: LibraryLoreEntry
}) {
  const dungeons = useDungeonRefs(user.uid, "master")
  const [chosen, setChosen] = useState("")
  const [busy, setBusy] = useState(false)
  const [added, setAdded] = useState<{
    dungeonId: string
    name: string
    entryId: string
  } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const dungeonId = chosen || dungeons?.items[0]?.id || ""

  async function add() {
    const dungeon = dungeons?.items.find((d) => d.id === dungeonId)
    if (!dungeon) return
    setBusy(true)
    setError(null)
    setAdded(null)
    try {
      const ref = doc(collection(db, "dungeons", dungeon.id, "lore"))
      await setDoc(ref, {
        kind: entry.kind,
        title: entry.title,
        body: entry.body,
        visibility: "private",
        createdAt: serverTimestamp(),
      })
      await keepDungeon(dungeon.id)
      setAdded({ dungeonId: dungeon.id, name: dungeon.name, entryId: ref.id })
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <aside className="sec-section sec-top flex flex-col gap-3 self-start rounded-xl border border-border bg-card p-5">
      <h2 className="font-heading text-lg font-semibold">Add to a dungeon</h2>
      <p className="text-sm text-muted-foreground">
        Puts a private copy in a dungeon you run, hidden from players until you
        share it there. Changes here won&apos;t affect the copy.
      </p>
      {!dungeons ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : dungeons.error ? (
        <p className="text-sm text-destructive">{dungeons.error}</p>
      ) : dungeons.items.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          You don&apos;t run any dungeons yet.
        </p>
      ) : (
        <>
          <select
            aria-label="Dungeon"
            value={dungeonId}
            onChange={(event) => setChosen(event.target.value)}
            className={selectClass}
          >
            {dungeons.items.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <Button onClick={add} disabled={busy || !dungeonId}>
            {busy ? "Adding…" : "Add to dungeon"}
          </Button>
        </>
      )}
      {added ? (
        <p role="status" className="text-sm">
          Added to {added.name}.{" "}
          <Link
            href={`/dungeons/${added.dungeonId}?created=${entry.kind}/${added.entryId}`}
            className="underline"
          >
            Open it
          </Link>
        </p>
      ) : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </aside>
  )
}
