"use client"

import Link from "next/link"
import { useParams, useSearchParams } from "next/navigation"
import { Suspense, useState } from "react"
import type { User } from "firebase/auth"
import { deleteDoc, doc } from "firebase/firestore"

import { AppPage, PageTitle } from "@/components/app-page"
import { BROWSE_ICONS } from "@/components/browse-icons"
import { Tag } from "@/components/form-fields"
import { PlayerMadeSection } from "@/components/public-listing"
import { VisibilityTag } from "@/components/visibility"
import { Button, buttonVariants } from "@/components/ui/button"
import { useLibrary } from "@/hooks/use-library"
import {
  kindFromCollection,
  sheetSummary,
  type EntityKindInfo,
  type LibraryEntity,
} from "@/lib/entities"
import { db } from "@/lib/firebase"
import { publicCategory } from "@/lib/public-listings"
import { SYSTEMS, systemTag, type SystemId } from "@/lib/systems"
import { worldLabel } from "@/lib/worlds"
import { CONTENT_ACCENTS } from "@/lib/accents"
import { PortraitThumb } from "@/components/portrait"
import { sheetPortrait } from "@/lib/portrait"
import { cn } from "@/lib/utils"

/** A library list: /libraries/characters, /libraries/npcs, /libraries/creatures. */
export default function LibraryListPage() {
  const { kind } = useParams<{ kind: string }>()
  const info = kindFromCollection(kind)

  return (
    <AppPage
      back={{ href: "/libraries", label: "Libraries" }}
      accent={info ? CONTENT_ACCENTS[info.collection] : undefined}
    >
      {(user) =>
        info ? (
          <Suspense>
            <LibraryList user={user} info={info} />
          </Suspense>
        ) : (
          <p className="text-muted-foreground">There&apos;s no library here.</p>
        )
      }
    </AppPage>
  )
}

function LibraryList({ user, info }: { user: User; info: EntityKindInfo }) {
  const library = useLibrary(user.uid, info.collection)
  const [filter, setFilter] = useState<SystemId | "all">("all")
  // Set by the wizard (`?created={id}` / `?updated={id}`) to highlight the
  // one just saved.
  const searchParams = useSearchParams()
  const updated = searchParams.has("updated")
  const savedId = searchParams.get("created") ?? searchParams.get("updated")
  const saved = library?.items.find((e) => e.id === savedId)
  // The card whose View / Edit / Delete / Play buttons are showing.
  const [openId, setOpenId] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  async function onDelete(entity: LibraryEntity) {
    if (
      !window.confirm(
        `Delete ${entity.name}? Copies already in your dungeons stay there.`
      )
    )
      return
    setDeleteError(null)
    try {
      await deleteDoc(doc(db, info.collection, entity.id))
      setOpenId(null)
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : "Something went wrong."
      )
    }
  }
  const shown =
    library?.items.filter((e) => filter === "all" || e.system === filter) ?? []

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageTitle
          title={info.plural}
          description={info.description}
          icon={BROWSE_ICONS[info.collection]}
        />
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/libraries/${info.collection}/templates`}
            className={buttonVariants({ variant: "outline" })}
          >
            Start from a template
          </Link>
          <Link
            href={`/libraries/${info.collection}/new`}
            className={buttonVariants()}
          >
            Create {info.singularLower}
          </Link>
        </div>
      </div>

      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Filter by rule system"
      >
        {[{ id: "all" as const, label: "All" }, ...SYSTEMS].map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={filter === s.id}
            onClick={() => setFilter(s.id)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm",
              filter === s.id
                ? "border-primary bg-primary/10"
                : "border-border hover:bg-muted"
            )}
          >
            {s.label}
          </button>
        ))}
      </div>

      {saved ? (
        <p
          role="status"
          className="rounded-lg border border-primary/40 bg-primary/5 px-4 py-3 text-sm"
        >
          <span className="font-medium">{saved.name}</span>{" "}
          {updated ? "was updated." : `was added to your ${info.pluralLower}.`}
        </p>
      ) : null}
      {deleteError ? (
        <p className="text-sm text-destructive">{deleteError}</p>
      ) : null}

      {!library ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : library.error ? (
        <p className="text-sm text-destructive">{library.error}</p>
      ) : shown.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">
          {library.items.length === 0
            ? `No ${info.pluralLower} yet. Create one to get started.`
            : `No ${info.pluralLower} built on that system.`}
        </p>
      ) : (
        <ul
          className={`grid gap-3 sm:grid-cols-2 accent-${CONTENT_ACCENTS[info.collection]}`}
        >
          {shown.map((entity) => {
            const isSaved = entity.id === savedId
            const isOpen = openId === entity.id
            const detailHref = `/libraries/${info.collection}/${entity.id}`
            return (
              <li
                key={entity.id}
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
                  onClick={() => setOpenId(isOpen ? null : entity.id)}
                  className="flex w-full items-start gap-3 rounded-xl p-4 text-left hover:bg-muted/50"
                >
                  {info.kind === "character" ? (
                    <PortraitThumb
                      portrait={sheetPortrait(entity.sheet)}
                      className="size-16"
                      label={`Portrait of ${entity.name}`}
                    />
                  ) : null}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{entity.name}</p>
                    <p className="mt-0.5 truncate text-sm text-muted-foreground">
                      {sheetSummary(
                        info.kind,
                        entity.system,
                        entity.sheet,
                        entity.world
                      )}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {isSaved ? (
                        <Tag>{updated ? "Just updated" : "Just added"}</Tag>
                      ) : null}
                      <Tag>{systemTag(entity.system)}</Tag>
                      {entity.world ? (
                        <Tag>{worldLabel(entity.world)}</Tag>
                      ) : null}
                      <VisibilityTag value={entity.visibility} />
                    </div>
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
                      href={`${detailHref}/edit`}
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
                      onClick={() => onDelete(entity)}
                    >
                      Delete
                    </Button>
                    <Link
                      href={`/dungeons?use=${info.collection}/${entity.id}`}
                      className={buttonVariants({
                        size: "sm",
                        className: "ml-auto",
                      })}
                    >
                      {info.kind === "character" ? "Play" : "Use"}
                    </Link>
                  </div>
                ) : null}
              </li>
            )
          })}
        </ul>
      )}

      <PlayerMadeSection
        user={user}
        category={publicCategory(info.collection)!}
      />
    </>
  )
}
