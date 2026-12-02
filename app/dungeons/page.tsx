"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState, type FormEvent } from "react"
import type { User } from "firebase/auth"
import {
  collection,
  onSnapshot,
  query,
  where,
  type Timestamp,
} from "firebase/firestore"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Add01Icon,
  ArrowRight01Icon,
  Layout01Icon,
  Link01Icon,
} from "@hugeicons/core-free-icons"

import { AppPage, PageTitle } from "@/components/app-page"
import { SectionCard } from "@/components/section-card"
import { Button } from "@/components/ui/button"
import { db } from "@/lib/firebase"

type DungeonSummary = {
  id: string
  name: string
  createdAt: Timestamp | null
}

type ListState = {
  uid: string
  dungeons: DungeonSummary[]
  error: string | null
}

const inputClass =
  "h-9 w-full min-w-0 rounded-md border border-border bg-background px-3 text-base outline-none md:text-sm focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

/**
 * Live list of dungeons matching `field` (`master ==` uid, or `players`
 * array-contains uid), newest first. Sorted client-side to avoid needing a
 * composite index; see documentation/firestore-schema.md.
 */
function useDungeons(user: User, mode: "master" | "player") {
  // Tagged with the uid it was loaded for, so a list from a previous user
  // reads as "not loaded" without resetting state inside the effect.
  const [state, setState] = useState<ListState | null>(null)

  useEffect(() => {
    const uid = user.uid
    const dungeonsQuery =
      mode === "master"
        ? query(collection(db, "dungeons"), where("master", "==", uid))
        : query(
            collection(db, "dungeons"),
            where("players", "array-contains", uid)
          )

    return onSnapshot(
      dungeonsQuery,
      (snapshot) => {
        setState({
          uid,
          error: null,
          dungeons: snapshot.docs
            .map((doc) => ({
              id: doc.id,
              name: doc.data().name as string,
              createdAt:
                (doc.data().createdAt as Timestamp | undefined) ?? null,
            }))
            .sort(
              (a, b) =>
                (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0)
            ),
        })
      },
      (err) => setState({ uid, dungeons: [], error: err.message })
    )
  }, [user, mode])

  return state?.uid === user.uid ? state : null
}

/**
 * Accepts a full invite link (".../dungeons/{id}/join"), a dungeon link, or a
 * bare dungeon id, and returns the id.
 */
function dungeonIdFrom(input: string) {
  const trimmed = input.trim()
  const match = trimmed.match(/dungeons\/([^/?#\s]+)/)
  if (match) return match[1]
  return /^[A-Za-z0-9_-]+$/.test(trimmed) ? trimmed : null
}

export default function DungeonsPage() {
  return (
    <AppPage back={{ href: "/dashboard", label: "Dashboard" }}>
      {(user) => <DungeonsDashboard user={user} />}
    </AppPage>
  )
}

function DungeonsDashboard({ user }: { user: User }) {
  const router = useRouter()
  const mastered = useDungeons(user, "master")
  const joined = useDungeons(user, "player")
  const [invite, setInvite] = useState("")
  const [inviteError, setInviteError] = useState<string | null>(null)

  function onJoin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const id = dungeonIdFrom(invite)
    if (!id) {
      setInviteError("That doesn't look like an invite link.")
      return
    }
    router.push(`/dungeons/${id}/join`)
  }

  return (
    <>
      <PageTitle
        title="Dungeons"
        description="Build worlds as a DM, or join one as a player."
      />

      <section className="grid gap-4 md:grid-cols-3">
        <div className="flex flex-col rounded-xl border border-border bg-card p-5 text-card-foreground">
          <ActionHeading icon={Add01Icon} title="Create" />
          <p className="mt-1 flex-1 text-sm text-muted-foreground">
            Forge a new dungeon and run it as its DM.
          </p>
          <Button
            className="mt-4 self-start"
            onClick={() => router.push("/dungeons/new")}
          >
            Create dungeon
          </Button>
        </div>

        <form
          onSubmit={onJoin}
          className="flex flex-col rounded-xl border border-border bg-card p-5 text-card-foreground"
        >
          <ActionHeading icon={Link01Icon} title="Join" />
          <label
            htmlFor="invite"
            className="mt-1 text-sm text-muted-foreground"
          >
            Paste an invite link from your DM.
          </label>
          <div className="mt-4 flex gap-2">
            <input
              id="invite"
              value={invite}
              onChange={(event) => {
                setInvite(event.target.value)
                setInviteError(null)
              }}
              placeholder="https://…/dungeons/…/join"
              className={inputClass}
            />
            <Button type="submit" variant="outline" disabled={!invite.trim()}>
              Join
            </Button>
          </div>
          {inviteError ? (
            <p className="mt-2 text-xs text-destructive">{inviteError}</p>
          ) : null}
        </form>

        <SectionCard
          icon={Layout01Icon}
          title="Templates"
          body="Start from a ready-made world instead of a blank page."
        />
      </section>

      <section className="grid gap-5 md:grid-cols-2">
        <DungeonList
          title="Your dungeons"
          audience="DM"
          state={mastered}
          empty="No dungeons yet. Every legend needs a world to live in."
        />
        <DungeonList
          title="Joined dungeons"
          audience="Player"
          state={joined}
          empty="You haven't joined a dungeon yet. Ask your DM for an invite link."
        />
      </section>
    </>
  )
}

function ActionHeading({
  icon,
  title,
}: {
  icon: typeof Add01Icon
  title: string
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex size-9 items-center justify-center rounded-lg bg-muted">
        <HugeiconsIcon icon={icon} className="size-5" />
      </div>
      <h2 className="font-heading text-base font-semibold">{title}</h2>
    </div>
  )
}

function DungeonList({
  title,
  audience,
  state,
  empty,
}: {
  title: string
  audience: string
  state: ListState | null
  empty: string
}) {
  return (
    <div className="flex flex-col rounded-xl border border-border bg-card p-6 text-card-foreground">
      <div>
        <h2 className="font-heading text-base font-semibold">{title}</h2>
        <p className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
          {audience}
        </p>
      </div>
      <div className="mt-5 flex flex-1 flex-col">
        {state?.error ? (
          <p className="text-sm text-destructive">{state.error}</p>
        ) : !state ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : state.dungeons.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {state.dungeons.map((dungeon) => (
              <li key={dungeon.id}>
                <Link
                  href={`/dungeons/${dungeon.id}`}
                  className="group flex items-center justify-between gap-3 rounded-lg border border-border px-4 py-3 text-sm transition-colors hover:bg-muted"
                >
                  <span className="truncate">{dungeon.name}</span>
                  <HugeiconsIcon
                    icon={ArrowRight01Icon}
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                  />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
            {empty}
          </div>
        )}
      </div>
    </div>
  )
}
