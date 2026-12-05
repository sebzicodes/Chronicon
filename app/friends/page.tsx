"use client"

import Link from "next/link"
import { useState } from "react"
import type { User } from "firebase/auth"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  BubbleChatIcon,
  Search01Icon,
  Share08Icon,
  UserGroup03Icon,
  UserGroupIcon,
  UserMultipleIcon,
} from "@hugeicons/core-free-icons"

import { AppPage, PageTitle } from "@/components/app-page"
import { FriendsList } from "@/components/friends-list"
import {
  PlayerDirectory,
  PlayerDirectoryLocked,
} from "@/components/player-directory"
import { SectionCard } from "@/components/section-card"
import { Button } from "@/components/ui/button"
import { UserSearch } from "@/components/user-search"
import { useFriendships } from "@/hooks/use-friendships"
import { useProfile } from "@/hooks/use-profile"
import { requestFriend } from "@/lib/friends"
import { publicNameFor, type DirectoryEntry } from "@/lib/profile"

const sections = [
  {
    title: "Messaging Lounge",
    body: "Talk with your party between sessions.",
    icon: BubbleChatIcon,
    href: "/chat",
    accent: "sky",
  },
  {
    title: "Collectives",
    body: "Groups with their own page: your gaming group, guild or weekly table.",
    icon: UserGroup03Icon,
    href: "/collectives",
    accent: "teal",
  },
  {
    title: "Share",
    body: "Send characters, items and lore to your friends.",
    icon: Share08Icon,
  },
] as const

/**
 * Friends dashboard: your friends and requests (message, accept, remove),
 * player search over public profiles with Add friend, and what's next.
 */
export default function FriendsPage() {
  return (
    <AppPage back={{ href: "/dashboard", label: "Dashboard" }} accent="teal">
      {(user) => <Friends user={user} />}
    </AppPage>
  )
}

function Friends({ user }: { user: User }) {
  const { loaded, profile } = useProfile(user.uid)
  const name = publicNameFor(user, profile)
  const friendships = useFriendships(user.uid)?.friendships
  const addFriend = (entry: DirectoryEntry) => (
    <AddFriendButton
      me={{ uid: user.uid, name }}
      entry={entry}
      status={friendships?.find((f) => f.uid === entry.uid)?.status ?? null}
    />
  )

  return (
    <>
      <PageTitle
        icon={UserGroupIcon}
        title="Friends"
        description="Your party, your table, your people."
      />
      <section className="sec-section accent-teal flex flex-col gap-4 rounded-xl border border-border bg-card p-6 text-card-foreground">
        <div className="flex items-center gap-3">
          <div className="sec-icon flex size-9 items-center justify-center rounded-lg">
            <HugeiconsIcon icon={UserGroupIcon} className="size-5" />
          </div>
          <div>
            <h2 className="font-heading text-base font-semibold">
              Friends list
            </h2>
            <p className="text-sm text-muted-foreground">
              Everyone you adventure with. Messages go to their{" "}
              <Link href="/inbox" className="underline">
                inbox
              </Link>
              .
            </p>
          </div>
        </div>
        <FriendsList user={user} name={name} />
      </section>
      <section className="sec-section accent-sky flex flex-col gap-4 rounded-xl border border-border bg-card p-6 text-card-foreground">
        <div className="flex items-center gap-3">
          <div className="sec-icon flex size-9 items-center justify-center rounded-lg">
            <HugeiconsIcon icon={UserMultipleIcon} className="size-5" />
          </div>
          <div>
            <h2 className="font-heading text-base font-semibold">Players</h2>
            <p className="text-sm text-muted-foreground">
              Everyone with a public profile. Filter by city or experience.
            </p>
          </div>
        </div>
        {!loaded ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : profile?.visibility === "public" ? (
          <PlayerDirectory uid={user.uid} action={addFriend} />
        ) : (
          <PlayerDirectoryLocked />
        )}
      </section>
      <section className="sec-section accent-indigo flex flex-col gap-4 rounded-xl border border-border bg-card p-6 text-card-foreground">
        <div className="flex items-center gap-3">
          <div className="sec-icon flex size-9 items-center justify-center rounded-lg">
            <HugeiconsIcon icon={Search01Icon} className="size-5" />
          </div>
          <div>
            <h2 className="font-heading text-base font-semibold">Search</h2>
            <p className="text-sm text-muted-foreground">
              Find other players and DMs by @username.{" "}
              <Link href="/profile" className="underline">
                Your profile privacy
              </Link>{" "}
              decides whether they can find you.
            </p>
          </div>
        </div>
        <UserSearch uid={user.uid} action={addFriend} />
      </section>
      <section className="grid gap-4 sm:grid-cols-2">
        {sections.map((feature) => (
          <SectionCard key={feature.title} {...feature} />
        ))}
      </section>
    </>
  )
}

function AddFriendButton({
  me,
  entry,
  status,
}: {
  me: { uid: string; name: string }
  entry: DirectoryEntry
  status: "pending" | "accepted" | null
}) {
  const [sending, setSending] = useState(false)
  const [failed, setFailed] = useState(false)
  if (status === "accepted")
    return <span className="text-xs text-muted-foreground">Friends</span>
  if (status === "pending")
    return <span className="text-xs text-muted-foreground">Requested</span>
  return (
    <Button
      size="sm"
      variant="outline"
      disabled={sending}
      onClick={() => {
        setSending(true)
        setFailed(false)
        requestFriend(me, { uid: entry.uid, name: entry.displayName })
          .catch(() => setFailed(true))
          .finally(() => setSending(false))
      }}
    >
      {failed ? "Try again" : sending ? "Sending…" : "Add friend"}
    </Button>
  )
}
