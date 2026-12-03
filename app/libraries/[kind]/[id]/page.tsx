"use client"

import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import type { User } from "firebase/auth"
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  updateDoc,
  where,
} from "firebase/firestore"

import { AppPage } from "@/components/app-page"
import { Tag } from "@/components/form-fields"
import { SheetView } from "@/components/sheet-view"
import { VisibilityControl } from "@/components/visibility"
import { Button, buttonVariants } from "@/components/ui/button"
import { useDungeonRefs, type DungeonRef } from "@/hooks/use-library"
import {
  kindFromCollection,
  toLibraryEntity,
  type EntityKindInfo,
  type LibraryEntity,
} from "@/lib/entities"
import { addEntityToDungeon, setPartyCharacter } from "@/lib/entity-actions"
import { db } from "@/lib/firebase"
import { systemById, systemTag } from "@/lib/systems"
import { worldLabel } from "@/lib/worlds"

/** One character, NPC or creature: its sheet and compatible dungeons. */
export default function LibraryEntityPage() {
  const { kind, id } = useParams<{ kind: string; id: string }>()
  const info = kindFromCollection(kind)

  return (
    <AppPage
      back={{
        href: `/libraries/${info?.collection ?? ""}`,
        label: info?.plural ?? "Libraries",
      }}
    >
      {(user) =>
        info ? (
          <EntityDetail key={id} user={user} info={info} id={id} />
        ) : (
          <p className="text-muted-foreground">There&apos;s nothing here.</p>
        )
      }
    </AppPage>
  )
}

function EntityDetail({
  user,
  info,
  id,
}: {
  user: User
  info: EntityKindInfo
  id: string
}) {
  const router = useRouter()
  const [entity, setEntity] = useState<LibraryEntity | null>(null)
  const [missing, setMissing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    return onSnapshot(
      doc(db, info.collection, id),
      (snapshot) => {
        const data = snapshot.data()
        const next = data ? toLibraryEntity(snapshot.id, data) : null
        setEntity(next)
        setMissing(!next)
      },
      // Not yours (or deleted): the rules deny the read.
      () => setMissing(true)
    )
  }, [info.collection, id])

  async function onDelete() {
    if (!entity) return
    if (
      !window.confirm(
        `Delete ${entity.name}? Copies already in your dungeons stay there.`
      )
    )
      return
    try {
      await deleteDoc(doc(db, info.collection, id))
      router.replace(`/libraries/${info.collection}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
    }
  }

  if (missing) {
    return (
      <p className="text-muted-foreground">
        That {info.singularLower} doesn&apos;t exist, or it&apos;s private.
      </p>
    )
  }
  if (!entity) return <p className="text-sm text-muted-foreground">Loading…</p>

  // Shared by link or public: someone else's, so view only.
  const isOwner = entity.owner === user.uid

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <article className="flex flex-col gap-6 rounded-xl border border-border bg-card p-5 sm:p-6">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-heading text-2xl font-semibold">
              {entity.name}
            </h1>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Tag>{systemTag(entity.system)}</Tag>
              {entity.world ? <Tag>{worldLabel(entity.world)}</Tag> : null}
              {isOwner ? null : <Tag>Shared with you</Tag>}
            </div>
          </div>
          {isOwner ? (
            <div className="flex gap-2">
              <Link
                href={`/libraries/${info.collection}/${id}/edit`}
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
        {isOwner ? (
          <VisibilityControl
            value={entity.visibility}
            shareUrl={`/libraries/${info.collection}/${id}`}
            onChange={(visibility) =>
              updateDoc(doc(db, info.collection, id), { visibility })
            }
          />
        ) : null}
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <SheetView
          kind={info.kind}
          system={entity.system}
          sheet={entity.sheet}
          world={entity.world}
          details={entity.details}
        />
        {isOwner ? (
          <Button
            className="self-end"
            onClick={() =>
              document
                .getElementById("dungeons")
                ?.scrollIntoView({ block: "start", behavior: "smooth" })
            }
          >
            {info.kind === "character" ? "Play" : "Use"}
          </Button>
        ) : null}
      </article>

      {isOwner ? (
        <CompatibleDungeons user={user} info={info} entity={entity} />
      ) : null}
    </div>
  )
}

function CompatibleDungeons({
  user,
  info,
  entity,
}: {
  user: User
  info: EntityKindInfo
  entity: LibraryEntity
}) {
  const isCharacter = info.kind === "character"
  const dungeons = useDungeonRefs(user.uid, isCharacter ? "player" : "master")
  // Same rule system is required; same world just sorts first.
  const compatible = dungeons?.items
    .filter((d) => d.system === entity.system)
    .sort(
      (a, b) =>
        Number(b.world === entity.world) - Number(a.world === entity.world)
    )
  const otherCount = (dungeons?.items.length ?? 0) - (compatible?.length ?? 0)
  const systemLabel = systemById(entity.system)?.label

  return (
    <aside
      id="dungeons"
      // Play / Use on a library card links here: the page loads async, so
      // the browser can't scroll to the hash itself.
      ref={(el) => {
        if (el && window.location.hash === "#dungeons")
          el.scrollIntoView({ block: "start", behavior: "smooth" })
      }}
      className="flex scroll-mt-4 flex-col gap-3 self-start rounded-xl border border-border bg-card p-5"
    >
      <h2 className="font-heading text-lg font-semibold">
        Compatible dungeons
      </h2>
      <p className="text-sm text-muted-foreground">
        {isCharacter
          ? `Dungeons you've joined that run ${systemLabel} rules.`
          : `Dungeons you run with ${systemLabel} rules.`}
      </p>
      {!dungeons ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : dungeons.error ? (
        <p className="text-sm text-destructive">{dungeons.error}</p>
      ) : compatible!.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          None yet.{" "}
          {isCharacter
            ? "Join a dungeon with an invite link from its DM."
            : "Create a dungeon with the same rule system."}
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {compatible!.map((dungeon) =>
            isCharacter ? (
              <PartyRow
                key={dungeon.id}
                user={user}
                dungeon={dungeon}
                entity={entity}
              />
            ) : (
              <DungeonRow
                key={dungeon.id}
                info={info}
                dungeon={dungeon}
                entity={entity}
              />
            )
          )}
        </ul>
      )}
      {otherCount > 0 ? (
        <p className="text-xs text-muted-foreground">
          {otherCount} other dungeon{otherCount === 1 ? "" : "s"} use a
          different rule system.
        </p>
      ) : null}
    </aside>
  )
}

function RowShell({
  dungeon,
  children,
}: {
  dungeon: DungeonRef
  children: React.ReactNode
}) {
  return (
    <li className="flex items-center justify-between gap-3 py-2.5">
      <div className="min-w-0">
        <Link
          href={`/dungeons/${dungeon.id}`}
          className="block truncate text-sm font-medium hover:underline"
        >
          {dungeon.name}
        </Link>
        {dungeon.world ? (
          <p className="text-xs text-muted-foreground">
            {worldLabel(dungeon.world)}
          </p>
        ) : null}
      </div>
      {children}
    </li>
  )
}

/** A dungeon the player has joined: play this character there. */
function PartyRow({
  user,
  dungeon,
  entity,
}: {
  user: User
  dungeon: DungeonRef
  entity: LibraryEntity
}) {
  const [current, setCurrent] = useState<string | null | undefined>(undefined)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    return onSnapshot(
      doc(db, "dungeons", dungeon.id, "party", user.uid),
      (snapshot) =>
        setCurrent((snapshot.data()?.characterId as string) ?? null),
      () => setCurrent(null)
    )
  }, [dungeon.id, user.uid])

  if (current === entity.id)
    return (
      <RowShell dungeon={dungeon}>
        <Tag>Playing</Tag>
      </RowShell>
    )

  return (
    <RowShell dungeon={dungeon}>
      <Button
        size="sm"
        variant="outline"
        disabled={busy || current === undefined}
        onClick={async () => {
          if (
            current &&
            !window.confirm(
              "Swap your current character in this dungeon for this one?"
            )
          )
            return
          setBusy(true)
          try {
            await setPartyCharacter(user, entity, dungeon.id)
          } catch (err) {
            window.alert(
              err instanceof Error ? err.message : "Something went wrong."
            )
          } finally {
            setBusy(false)
          }
        }}
      >
        {current ? "Swap in" : "Play here"}
      </Button>
    </RowShell>
  )
}

/** A dungeon the user runs: add a copy of this NPC/creature to it. */
function DungeonRow({
  info,
  dungeon,
  entity,
}: {
  info: EntityKindInfo
  dungeon: DungeonRef
  entity: LibraryEntity
}) {
  const [copies, setCopies] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    return onSnapshot(
      query(
        collection(db, "dungeons", dungeon.id, info.collection),
        where("sourceId", "==", entity.id)
      ),
      (snapshot) => setCopies(snapshot.size),
      () => setCopies(0)
    )
  }, [dungeon.id, info.collection, entity.id])

  if (info.kind === "character") return null
  const kind = info.kind

  return (
    <RowShell dungeon={dungeon}>
      <div className="flex shrink-0 items-center gap-2">
        {copies ? <Tag>{copies === 1 ? "Added" : `×${copies}`}</Tag> : null}
        <Button
          size="sm"
          variant="outline"
          disabled={busy || copies === null}
          onClick={async () => {
            setBusy(true)
            try {
              await addEntityToDungeon(kind, entity, dungeon.id)
            } catch (err) {
              window.alert(
                err instanceof Error ? err.message : "Something went wrong."
              )
            } finally {
              setBusy(false)
            }
          }}
        >
          {copies ? "Add another" : "Add"}
        </Button>
      </div>
    </RowShell>
  )
}
