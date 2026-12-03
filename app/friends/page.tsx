"use client"

import Link from "next/link"
import type { User } from "firebase/auth"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  BubbleChatIcon,
  Search01Icon,
  Share08Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons"

import { AppPage, PageTitle } from "@/components/app-page"
import { SectionCard } from "@/components/section-card"
import { UserSearch } from "@/components/user-search"

const comingSoon = [
  {
    title: "Friends list",
    body: "Everyone you adventure with, in one list.",
    icon: UserGroupIcon,
  },
  {
    title: "Chat",
    body: "Talk with your party between sessions.",
    icon: BubbleChatIcon,
  },
  {
    title: "Share",
    body: "Send characters, items and lore to your friends.",
    icon: Share08Icon,
  },
] as const

/** Friends dashboard: player search (public profiles) and what's next. */
export default function FriendsPage() {
  return (
    <AppPage back={{ href: "/dashboard", label: "Dashboard" }}>
      {(user) => <Friends user={user} />}
    </AppPage>
  )
}

function Friends({ user }: { user: User }) {
  return (
    <>
      <PageTitle
        title="Friends"
        description="Your party, your table, your people."
      />
      <section className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6 text-card-foreground">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-muted">
            <HugeiconsIcon icon={Search01Icon} className="size-5" />
          </div>
          <div>
            <h2 className="font-heading text-base font-semibold">Search</h2>
            <p className="text-sm text-muted-foreground">
              Find other players and DMs by name.{" "}
              <Link href="/profile" className="underline">
                Your profile privacy
              </Link>{" "}
              decides whether they can find you.
            </p>
          </div>
        </div>
        <UserSearch uid={user.uid} />
      </section>
      <section className="grid gap-4 sm:grid-cols-2">
        {comingSoon.map((feature) => (
          <SectionCard key={feature.title} {...feature} />
        ))}
      </section>
    </>
  )
}
