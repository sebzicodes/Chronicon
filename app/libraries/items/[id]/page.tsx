"use client"

import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import type { User } from "firebase/auth"
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore"

import { AppPage } from "@/components/app-page"
import { Tag, selectClass } from "@/components/form-fields"
import { RarityTag, rarityGlowClass } from "@/components/rarity"
import { Button, buttonVariants } from "@/components/ui/button"
import { VisibilityControl } from "@/components/visibility"
import { ReportButton } from "@/components/report-button"
import { SaveCopy } from "@/components/save-copy"
import { useDungeonRefs } from "@/hooks/use-library"
import { db } from "@/lib/firebase"
import {
  itemCategoryLabel,
  itemFieldLabels,
  itemKindInfo,
  pickItemFields,
  toLibraryItem,
  type LibraryItem,
} from "@/lib/items"
import { cn } from "@/lib/utils"

/** One library item: its card, privacy, and adding it to a dungeon. */
export default function LibraryItemPage() {
  const { id } = useParams<{ id: string }>()
  return (
    <AppPage back={{ href: "/libraries/items", label: "Items" }} accent="gold">
      {(user) => <ItemDetail key={id} user={user} id={id} />}
    </AppPage>
  )
}

function ItemDetail({ user, id }: { user: User; id: string }) {
  const router = useRouter()
  const [item, setItem] = useState<LibraryItem | null>(null)
  const [missing, setMissing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    return onSnapshot(
      doc(db, "items", id),
      (snapshot) => {
        const data = snapshot.data()
        const next = data ? toLibraryItem(snapshot.id, data) : null
        setItem(next)
        setMissing(!next)
      },
      // Someone else's private item (or deleted): the rules deny the read.
      () => setMissing(true)
    )
  }, [id])

  async function onDelete() {
    if (!item) return
    if (
      !window.confirm(
        `Delete ${item.name}? Copies already in your dungeons stay there.`
      )
    )
      return
    try {
      await deleteDoc(doc(db, "items", id))
      router.replace("/libraries/items")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
    }
  }

  if (missing) {
    return (
      <p className="text-muted-foreground">
        That item doesn&apos;t exist, or it&apos;s private.
      </p>
    )
  }
  if (!item) return <p className="text-sm text-muted-foreground">Loading…</p>

  // Shared by link or public: someone else's, so view only.
  const isOwner = item.owner === user.uid

  const labels = itemFieldLabels(item.kind, item.category)

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <article
        className={cn(
          "flex flex-col gap-5 self-start rounded-xl border bg-card p-5 sm:p-6",
          rarityGlowClass(item.rarity)
        )}
      >
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-heading text-2xl font-semibold">{item.name}</h1>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <RarityTag value={item.rarity} />
              <Tag>{itemKindInfo(item.kind).label}</Tag>
              {item.category !== "other" ? (
                <Tag>{itemCategoryLabel(item.category)}</Tag>
              ) : null}
              {isOwner ? null : <Tag>Shared with you</Tag>}
            </div>
          </div>
          {isOwner ? (
            <div className="flex gap-2">
              <Link
                href={`/libraries/items?edit=${id}`}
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

        <dl className="grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-border p-3">
            <dt className="text-xs text-muted-foreground">
              {labels.durability}
            </dt>
            <dd className="font-heading text-xl font-semibold">
              {item.durability}
            </dd>
          </div>
          <div className="rounded-lg border border-border p-3">
            <dt className="text-xs text-muted-foreground">{labels.strength}</dt>
            <dd className="font-heading text-xl font-semibold">
              {item.strength}
            </dd>
          </div>
        </dl>

        <p className="whitespace-pre-wrap">{item.description}</p>
        {item.effects ? (
          <div>
            <h2 className="text-sm font-medium">Effects</h2>
            <p className="mt-1 text-sm whitespace-pre-wrap">{item.effects}</p>
          </div>
        ) : null}
        {item.lore ? (
          <div>
            <h2 className="text-sm font-medium">{labels.lore}</h2>
            <p className="mt-1 text-sm whitespace-pre-wrap text-muted-foreground italic">
              {item.lore}
            </p>
          </div>
        ) : null}

        {isOwner ? (
          <div className="border-t border-border pt-5">
            <VisibilityControl
              value={item.visibility}
              shareUrl={`/libraries/items/${id}`}
              docPath={`items/${id}`}
              withRating
              onChange={(visibility) =>
                updateDoc(doc(db, "items", id), { visibility })
              }
            />
          </div>
        ) : null}
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
      </article>

      {isOwner ? (
        <AddToDungeon user={user} item={item} />
      ) : (
        <div className="flex flex-col gap-2">
          <SaveCopy
            uid={user.uid}
            owner={item.owner}
            collectionName="items"
            fields={{ ...pickItemFields(item), rating: item.rating }}
            hrefBase="/libraries/items"
          />
          <ReportButton kind="content" path={`items/${id}`} />
        </div>
      )}
    </div>
  )
}

/** Copies the item (as private) into one of the dungeons the user runs. */
function AddToDungeon({ user, item }: { user: User; item: LibraryItem }) {
  const dungeons = useDungeonRefs(user.uid, "master")
  const [chosen, setChosen] = useState("")
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const dungeonId = chosen || dungeons?.items[0]?.id || ""

  async function add() {
    const dungeon = dungeons?.items.find((d) => d.id === dungeonId)
    if (!dungeon) return
    setBusy(true)
    setError(null)
    setMessage(null)
    try {
      await addDoc(collection(db, "dungeons", dungeon.id, "items"), {
        ...pickItemFields(item),
        visibility: "private",
        createdAt: serverTimestamp(),
      })
      setMessage(`Added to ${dungeon.name}.`)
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
        Puts a private copy in a dungeon you run. Changes here won&apos;t affect
        the copy.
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
      {message ? (
        <p role="status" className="text-sm">
          {message}{" "}
          <Link href={`/dungeons/${dungeonId}`} className="underline">
            Open it
          </Link>
        </p>
      ) : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </aside>
  )
}
