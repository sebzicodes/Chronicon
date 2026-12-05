"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"
import type { User } from "firebase/auth"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import {
  ArrowRight01Icon,
  Castle01Icon,
  Compass01Icon,
  ChartLineData01Icon,
  DiceFaces05Icon,
  HelpCircleIcon,
  LibraryIcon,
  MapPinIcon,
  Mic01Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons"

import { AppPage } from "@/components/app-page"
import { DashboardArt } from "@/components/dashboard-art"
import { SectionCard } from "@/components/section-card"
import { useProfile } from "@/hooks/use-profile"
import { nameFor } from "@/lib/profile"

const sections = [
  {
    title: "Dungeons",
    body: "Create a dungeon, join one with an invite link, or start from a template.",
    href: "/dungeons",
    icon: Castle01Icon,
    accent: "ember",
  },
  {
    title: "Libraries",
    body: "Your lore, backstories, characters, NPCs, creatures and items.",
    href: "/libraries",
    icon: LibraryIcon,
    accent: "arcane",
  },
  {
    title: "Friends",
    body: "Find your party, chat, and share what you've made.",
    href: "/friends",
    icon: UserGroupIcon,
    accent: "teal",
  },
  {
    title: "Browse",
    body: "Public dungeons, characters, items, maps and lore other people have made.",
    href: "/browse",
    icon: Compass01Icon,
    accent: "gold",
  },
] as const

const comingSoon = [
  {
    title: "Session logs",
    accent: "sky",
    body: "Talk through the session and get a running record of every decision.",
    icon: Mic01Icon,
  },
  {
    title: "Stat tracking",
    accent: "moss",
    body: "Follow your character's journey from level 1 to legend.",
    icon: ChartLineData01Icon,
  },
  {
    title: "Interactive map",
    accent: "gold",
    body: "DMs see the whole board. Players see only what they've discovered.",
    icon: MapPinIcon,
  },
  {
    title: "Dice roller",
    accent: "arcane",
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

/** Main dashboard: the hub that links to Dungeons, Libraries and Friends. */
export default function DashboardPage() {
  return <AppPage>{(user) => <Dashboard user={user} />}</AppPage>
}

/**
 * Accounts without a username haven't been through the sign-up details
 * screen yet (new sign ups that left early, older accounts): send them there.
 */
function Dashboard({ user }: { user: User }) {
  const router = useRouter()
  const { loaded, profile, error } = useProfile(user.uid)
  // …or no age band yet (asked of everyone once, lib/age.ts).
  const needsDetails =
    loaded && !error && (!profile?.username || !profile?.ageBand)

  useEffect(() => {
    if (needsDetails) router.replace("/welcome")
  }, [needsDetails, router])

  if (!loaded || needsDetails) {
    return <p className="text-sm text-muted-foreground">Loading…</p>
  }

  const newAccount = isNewAccount(user)
  const name = nameFor(user, profile ?? undefined)
  return (
    <>
      <section className="sec-section relative isolate overflow-hidden rounded-2xl border border-border">
        <DashboardArt className="absolute inset-0 -z-20 size-full" />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-linear-to-r from-background via-background/85 to-background/0 sm:via-background/70"
        />
        <div className="max-w-md px-5 py-8 sm:px-8 sm:py-12">
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-balance">
            {newAccount
              ? `Welcome to Chronicon, ${name}.`
              : `Welcome back, ${name}.`}
          </h1>
          <p className="mt-2 text-muted-foreground">
            {newAccount
              ? "Your chronicle starts here. Every campaign needs a world — begin by forging your first dungeon."
              : "Pick up where the story left off."}
          </p>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {sections.map((section) => (
          <SectionCard key={section.href} large {...section} />
        ))}
      </section>

      <Link
        href="/tutorial"
        className="group sec-card accent-sky flex items-center gap-3 rounded-xl border border-border bg-card p-4 text-card-foreground"
      >
        <span className="sec-icon flex size-9 shrink-0 items-center justify-center rounded-lg">
          <HugeiconsIcon icon={HelpCircleIcon} className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">
            {profile?.experience === "new" || profile?.experience === "beginner"
              ? "New to tabletop RPGs? Start here"
              : "Tutorial"}
          </p>
          <p className="text-xs text-muted-foreground">
            How the game works, and how to use Chronicon.
          </p>
        </div>
        <HugeiconsIcon
          icon={ArrowRight01Icon}
          className="size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5"
        />
      </Link>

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
              className={`rounded-xl border border-dashed border-border p-5 opacity-80 accent-${item.accent}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="sec-icon flex size-9 items-center justify-center rounded-lg">
                  <HugeiconsIcon icon={item.icon} className="size-5" />
                </span>
                <span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                  {"exploring" in item ? "Exploring" : "Coming soon"}
                </span>
              </div>
              <h3 className="mt-3 text-sm font-semibold">{item.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{item.body}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
