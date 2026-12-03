"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { useState } from "react"
import type { User } from "firebase/auth"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"

import { AppPage, PageTitle } from "@/components/app-page"
import { Tag } from "@/components/form-fields"
import { buttonVariants } from "@/components/ui/button"
import { useLibrary } from "@/hooks/use-library"
import {
  kindFromCollection,
  sheetSummary,
  type EntityKindInfo,
} from "@/lib/entities"
import { SYSTEMS, systemTag, type SystemId } from "@/lib/systems"
import { cn } from "@/lib/utils"

/** A library list: /libraries/characters, /libraries/npcs, /libraries/creatures. */
export default function LibraryListPage() {
  const { kind } = useParams<{ kind: string }>()
  const info = kindFromCollection(kind)

  return (
    <AppPage back={{ href: "/libraries", label: "Libraries" }}>
      {(user) =>
        info ? (
          <LibraryList user={user} info={info} />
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
  const shown =
    library?.items.filter((e) => filter === "all" || e.system === filter) ?? []

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageTitle title={info.plural} description={info.description} />
        <Link
          href={`/libraries/${info.collection}/new`}
          className={buttonVariants()}
        >
          Create {info.singularLower}
        </Link>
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
        <ul className="grid gap-3 sm:grid-cols-2">
          {shown.map((entity) => (
            <li key={entity.id}>
              <Link
                href={`/libraries/${info.collection}/${entity.id}`}
                className="group flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:bg-muted/50"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{entity.name}</p>
                  <p className="mt-0.5 truncate text-sm text-muted-foreground">
                    {sheetSummary(info.kind, entity.system, entity.sheet)}
                  </p>
                  <div className="mt-2">
                    <Tag>{systemTag(entity.system)}</Tag>
                  </div>
                </div>
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
