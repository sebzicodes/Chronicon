"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { signOut, type User } from "firebase/auth"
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
  Castle01Icon,
  ChartLineData01Icon,
  CheckmarkCircle02Icon,
  DiceFaces05Icon,
  Logout01Icon,
  MapPinIcon,
  Mic01Icon,
  Sword01Icon,
} from "@hugeicons/core-free-icons"

import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/use-auth"
import { auth, db } from "@/lib/firebase"
import { cn } from "@/lib/utils"

type Dungeon = {
  id: string
  name: string
  master: string
  createdAt: Timestamp | null
}

const comingSoon = [
  {
    title: "Session logs",
    body: "Talk through the session and get a running record of every decision.",
    icon: Mic01Icon,
  },
  {
    title: "Stat tracking",
    body: "Follow your character's journey from level 1 to legend.",
    icon: ChartLineData01Icon,
  },
  {
    title: "Interactive map",
    body: "DMs see the whole board. Players see only what they've discovered.",
    icon: MapPinIcon,
  },
  {
    title: "Dice roller",
    body: "Roll right where you're already tracking the story.",
    icon: DiceFaces05Icon,
    exploring: true,
  },
] as const

/**
 * Firebase sets creationTime and lastSignInTime to the same moment on sign
 * up, and only bumps lastSignInTime on a later sign in. So this is true from
 * account creation until the user next signs in, which is the window where a
 * "welcome" (rather than "welcome back") greeting makes sense.
 */
function isNewAccount(user: User) {
  const { creationTime, lastSignInTime } = user.metadata
  return Boolean(creationTime) && creationTime === lastSignInTime
}

function displayName(user: User) {
  return user.displayName || user.email?.split("@")[0] || "adventurer"
}

export default function DashboardPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  // Tagged with the uid they were loaded for, so a stale list from a
  // previous user (or no list yet) reads as "not loaded" without having to
  // reset state synchronously inside the effect below.
  const [dungeonsState, setDungeonsState] = useState<{
    uid: string
    dungeons: Dungeon[]
    error: string | null
  } | null>(null)

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login")
    }
  }, [loading, user, router])

  // Live query: every dungeon this signed-in user is the master of. This is
  // exactly the "master == uid" lookup the Firestore rules are built around
  // — see documentation/firestore-schema.md. Deliberately no `orderBy` here:
  // combining it with the `where` above needs a composite index, and this
  // sorts client-side instead so there's nothing to create/wait on during
  // early dev. Swap back to a server-side `orderBy` once dungeon lists are
  // big enough that client-side sort/pagination stops making sense.
  useEffect(() => {
    if (!user) return
    const uid = user.uid

    const dungeonsQuery = query(
      collection(db, "dungeons"),
      where("master", "==", uid)
    )

    const unsubscribe = onSnapshot(
      dungeonsQuery,
      (snapshot) => {
        setDungeonsState({
          uid,
          error: null,
          dungeons: snapshot.docs
            .map((doc) => ({
              id: doc.id,
              name: doc.data().name as string,
              master: doc.data().master as string,
              createdAt:
                (doc.data().createdAt as Timestamp | undefined) ?? null,
            }))
            .sort(
              (a, b) =>
                (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0)
            ),
        })
      },
      (err) => {
        setDungeonsState({ uid, dungeons: [], error: err.message })
      }
    )

    return unsubscribe
  }, [user])

  if (loading || !user) {
    return (
      <div className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">
        Loading…
      </div>
    )
  }

  const dungeonsLoaded = dungeonsState?.uid === user.uid
  const dungeons = dungeonsLoaded ? dungeonsState.dungeons : []
  const dungeonsError = dungeonsLoaded ? dungeonsState.error : null
  const newAccount = isNewAccount(user)
  const hasDungeon = dungeons.length > 0
  const showGettingStarted = dungeonsLoaded && !hasDungeon

  return (
    <div className="flex min-h-svh flex-col">
      <header className="border-b border-border">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-6 py-4">
          <Link
            href="/"
            className="font-heading text-lg font-semibold tracking-tight"
          >
            Chronicon
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-muted-foreground sm:inline">
              {user.email}
            </span>
            <Button variant="outline" size="sm" onClick={() => signOut(auth)}>
              <HugeiconsIcon icon={Logout01Icon} data-icon="inline-start" />
              Sign out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 px-6 py-12">
        <section>
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-balance">
            {newAccount
              ? `Welcome to Chronicon, ${displayName(user)}.`
              : `Welcome back, ${displayName(user)}.`}
          </h1>
          <p className="mt-2 text-muted-foreground">
            {newAccount
              ? "Your chronicle starts here. Every campaign needs a world — begin by forging your first dungeon."
              : "Pick up where the story left off."}
          </p>
        </section>

        {showGettingStarted ? (
          <section className="rounded-xl border border-border bg-muted/30 p-6">
            <h2 className="font-heading text-lg font-semibold">
              Getting started
            </h2>
            <ol className="mt-4 flex flex-col gap-3">
              <Step done title="Create your account" />
              <Step
                title="Forge your first dungeon"
                action={
                  <Button
                    size="sm"
                    onClick={() => router.push("/dungeons/new")}
                  >
                    Create dungeon
                  </Button>
                }
              />
              <Step title="Build a character" badge="Coming soon" muted />
            </ol>
          </section>
        ) : null}

        <section className="grid gap-5 md:grid-cols-2">
          {/* Dungeons (DM) */}
          <div className="flex flex-col rounded-xl border border-border bg-card p-6 text-card-foreground">
            <PanelHeader
              icon={Castle01Icon}
              title="Your dungeons"
              audience="DM"
              action={
                <Button size="sm" onClick={() => router.push("/dungeons/new")}>
                  <HugeiconsIcon icon={Add01Icon} data-icon="inline-start" />
                  New
                </Button>
              }
            />

            <div className="mt-5 flex flex-1 flex-col">
              {dungeonsError ? (
                <p className="text-sm text-destructive">{dungeonsError}</p>
              ) : !dungeonsLoaded ? (
                <p className="text-sm text-muted-foreground">Loading…</p>
              ) : hasDungeon ? (
                <ul className="flex flex-col gap-2">
                  {dungeons.map((dungeon) => (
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
                <EmptyState>
                  No dungeons yet. Every legend needs a world to live in.
                </EmptyState>
              )}
            </div>
          </div>

          {/* Characters (Player) */}
          <div className="flex flex-col rounded-xl border border-border bg-card p-6 text-card-foreground">
            <PanelHeader
              icon={Sword01Icon}
              title="Your characters"
              audience="Player"
              action={
                <Button size="sm" variant="outline" disabled>
                  <HugeiconsIcon icon={Add01Icon} data-icon="inline-start" />
                  New
                </Button>
              }
            />
            <div className="mt-5 flex flex-1 flex-col">
              <EmptyState>
                Character creation is still being forged. Your heroes will live
                here soon.
              </EmptyState>
            </div>
          </div>
        </section>

        <section>
          <h2 className="font-heading text-lg font-semibold">On the horizon</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Chronicon is still in development. Here&apos;s what&apos;s coming to
            your table.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {comingSoon.map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-dashed border-border p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <HugeiconsIcon
                    icon={item.icon}
                    className="size-5 text-muted-foreground"
                  />
                  <span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                    {"exploring" in item ? "Exploring" : "Coming soon"}
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-semibold">{item.title}</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}

function PanelHeader({
  icon,
  title,
  audience,
  action,
}: {
  icon: typeof Castle01Icon
  title: string
  audience: string
  action: React.ReactNode
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex items-center gap-3">
        <div className="flex size-9 items-center justify-center rounded-lg bg-muted">
          <HugeiconsIcon icon={icon} className="size-5" />
        </div>
        <div>
          <h2 className="font-heading text-base font-semibold">{title}</h2>
          <p className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
            {audience}
          </p>
        </div>
      </div>
      {action}
    </div>
  )
}

function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
      {children}
    </div>
  )
}

function Step({
  title,
  done = false,
  muted = false,
  badge,
  action,
}: {
  title: string
  done?: boolean
  muted?: boolean
  badge?: string
  action?: React.ReactNode
}) {
  return (
    <li className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        {done ? (
          <HugeiconsIcon
            icon={CheckmarkCircle02Icon}
            className="size-5 text-primary"
          />
        ) : (
          <span
            aria-hidden="true"
            className="size-5 rounded-full border-2 border-border"
          />
        )}
        <span
          className={cn(
            "text-sm",
            done && "text-muted-foreground line-through",
            muted && "text-muted-foreground"
          )}
        >
          {title}
          {done ? <span className="sr-only"> (done)</span> : null}
        </span>
      </div>
      {badge ? (
        <span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
          {badge}
        </span>
      ) : (
        action
      )}
    </li>
  )
}
