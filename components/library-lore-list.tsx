"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useState } from "react"
import type { User } from "firebase/auth"
import { deleteDoc, doc } from "firebase/firestore"

import { BROWSE_ICONS } from "@/components/browse-icons"
import { PageTitle } from "@/components/app-page"
import { Tag } from "@/components/form-fields"
import { PlayerMadeSection } from "@/components/public-listing"
import { Button, buttonVariants } from "@/components/ui/button"
import { VisibilityTag } from "@/components/visibility"
import { useLibraryLore } from "@/hooks/use-library-lore"
import { LORE_KINDS, type LoreEntry } from "@/lib/dungeon-lore"
import { db } from "@/lib/firebase"
import { LIBRARY_LORE, type LibraryLoreKind } from "@/lib/library-lore"
import { publicCategory } from "@/lib/public-listings"
import { cn } from "@/lib/utils"

/**
 * A text library (lore or backstories): the user's entries as cards. Tap a
 * card for View / Edit / Delete. `?created=` / `?updated=` (set by the form)
 * highlights the one just saved.
 */
export function LibraryLoreList({
  user,
  kind,
}: {
  user: User
  kind: LibraryLoreKind
}) {
  const info = LORE_KINDS[kind]
  const { href, description, empty } = LIBRARY_LORE[kind]
  const library = useLibraryLore(user.uid, kind)
  const searchParams = useSearchParams()
  const updated = searchParams.has("updated")
  const savedId = searchParams.get("created") ?? searchParams.get("updated")
  const saved = library?.entries.find((e) => e.id === savedId)
  const [openId, setOpenId] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  async function onDelete(entry: LoreEntry) {
    if (
      !window.confirm(
        `Delete “${entry.title}”? Copies already in your dungeons stay there.`
      )
    )
      return
    setDeleteError(null)
    try {
      await deleteDoc(doc(db, "lore", entry.id))
      setOpenId(null)
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : "Something went wrong."
      )
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageTitle
          title={info.title}
          description={description}
          icon={kind === "lore" ? BROWSE_ICONS.lore : BROWSE_ICONS.backstories}
        />
        <Link href={`${href}/new`} className={buttonVariants()}>
          Create {info.singular}
        </Link>
      </div>

      {saved ? (
        <p
          role="status"
          className="rounded-lg border border-primary/40 bg-primary/5 px-4 py-3 text-sm"
        >
          <span className="font-medium">{saved.title}</span>{" "}
          {updated ? "was updated." : "was added to your library."}
        </p>
      ) : null}
      {deleteError ? (
        <p className="text-sm text-destructive">{deleteError}</p>
      ) : null}

      {!library ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : library.error ? (
        <p className="text-sm text-destructive">{library.error}</p>
      ) : library.entries.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">
          {empty}
        </p>
      ) : (
        <ul
          className={`grid gap-3 sm:grid-cols-2 ${kind === "lore" ? "accent-arcane" : "accent-rose"}`}
        >
          {library.entries.map((entry) => {
            const isSaved = entry.id === savedId
            const isOpen = openId === entry.id
            const detailHref = `${href}/${entry.id}`
            return (
              <li
                key={entry.id}
                ref={
                  isSaved
                    ? (el) => el?.scrollIntoView({ block: "nearest" })
                    : undefined
                }
                data-open={isOpen}
                className={cn(
                  "sec-section rounded-xl border border-border bg-card transition-colors",
                  isSaved && "border-primary ring-2 ring-primary/30"
                )}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? null : entry.id)}
                  className="w-full rounded-xl p-4 text-left hover:bg-muted/50"
                >
                  <p className="truncate font-medium">{entry.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-sm whitespace-pre-wrap text-muted-foreground">
                    {entry.body}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {isSaved ? (
                      <Tag>{updated ? "Just updated" : "Just added"}</Tag>
                    ) : null}
                    <VisibilityTag value={entry.visibility} />
                  </div>
                </button>
                {isOpen ? (
                  <div className="flex flex-wrap gap-2 border-t border-border px-4 py-3">
                    <Link
                      href={detailHref}
                      className={buttonVariants({
                        variant: "outline",
                        size: "sm",
                      })}
                    >
                      View
                    </Link>
                    <Link
                      href={`${href}/new?edit=${entry.id}`}
                      className={buttonVariants({
                        variant: "outline",
                        size: "sm",
                      })}
                    >
                      Edit
                    </Link>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-destructive"
                      onClick={() => onDelete(entry)}
                    >
                      Delete
                    </Button>
                  </div>
                ) : null}
              </li>
            )
          })}
        </ul>
      )}

      <PlayerMadeSection
        user={user}
        category={publicCategory(kind === "lore" ? "lore" : "backstories")!}
      />
    </>
  )
}
