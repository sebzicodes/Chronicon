"use client"

import Link from "next/link"
import { useState } from "react"
import type { User } from "firebase/auth"

import { PersonAvatar, PersonName } from "@/components/person"
import { AppPage, PageTitle } from "@/components/app-page"
import { ComposeMessage } from "@/components/compose-message"
import { Button, buttonVariants } from "@/components/ui/button"
import { useFriendships } from "@/hooks/use-friendships"
import { useInbox } from "@/hooks/use-inbox"
import { useProfile } from "@/hooks/use-profile"
import { acceptFriend, removeFriend, type Friendship } from "@/lib/friends"
import { deleteMessage, markRead, type InboxMessage } from "@/lib/inbox"
import { publicNameFor } from "@/lib/profile"
import { cn } from "@/lib/utils"

/**
 * The user's inbox: messages, friend requests and dungeon invites from
 * other accounts, newest first. Opening one marks it read.
 */
export default function InboxPage() {
  return (
    <AppPage back={{ href: "/dashboard", label: "Dashboard" }}>
      {(user) => <Inbox user={user} />}
    </AppPage>
  )
}

function Inbox({ user }: { user: User }) {
  const inbox = useInbox(user.uid)
  const friendships = useFriendships(user.uid)?.friendships
  const { profile } = useProfile(user.uid)
  const name = publicNameFor(user, profile)
  const unread = inbox?.messages.filter((m) => !m.read).length ?? 0

  return (
    <>
      <PageTitle
        title="Inbox"
        description={
          unread > 0
            ? `${unread} unread. Messages, friend requests and dungeon invites.`
            : "Messages, friend requests and dungeon invites."
        }
      />
      {inbox?.error ? (
        <p className="text-sm text-destructive">{inbox.error}</p>
      ) : null}
      {!inbox ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : inbox.messages.length === 0 ? (
        <section className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          Nothing here yet. Messages from friends and invites from DMs land
          here.
        </section>
      ) : (
        <ul className="flex flex-col gap-3">
          {inbox.messages.map((message) => (
            <MessageCard
              key={message.id}
              user={user}
              name={name}
              message={message}
              friendships={friendships}
            />
          ))}
        </ul>
      )}
    </>
  )
}

function MessageCard({
  user,
  name,
  message,
  friendships,
}: {
  user: User
  name: string
  message: InboxMessage
  friendships: Friendship[] | undefined
}) {
  const [open, setOpen] = useState(false)
  const [replying, setReplying] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const pending = friendships?.find(
    (f) => f.uid === message.fromUid && f.status === "pending" && !f.outgoing
  )
  const isFriend = friendships?.some(
    (f) => f.uid === message.fromUid && f.status === "accepted"
  )

  function run(promise: Promise<unknown>) {
    setError(null)
    promise.catch((err) =>
      setError(err instanceof Error ? err.message : "Something went wrong.")
    )
  }

  function toggle() {
    setOpen(!open)
    if (!message.read) run(markRead(user, message.id))
  }

  // Notes the server sends (e.g. support requests), not from a person.
  const fromSystem = message.fromUid === "chronicon-support"
  const label =
    message.type === "friend-request"
      ? "Friend request"
      : message.type === "dungeon-invite"
        ? `Invite: ${message.dungeonName || "a dungeon"}`
        : message.type === "collective-invite"
          ? `Collective invite: ${message.collectiveName || "a collective"}`
          : "Message"
  const when = message.createdAt?.toDate().toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })

  return (
    <li
      className={cn(
        "sec-section flex flex-col gap-3 rounded-xl border bg-card p-4 text-card-foreground",
        message.read ? "border-border" : "sec-top border-primary/60"
      )}
    >
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        className="flex items-start gap-3 text-left"
      >
        <PersonAvatar uid={message.fromUid} fallback={message.fromName} />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <p className="truncate font-medium">
              {!message.read ? (
                <span
                  aria-label="Unread"
                  className="mr-1.5 inline-block size-2 rounded-full bg-primary"
                />
              ) : null}
              <PersonName uid={message.fromUid} fallback={message.fromName} />
            </p>
            {when ? (
              <span className="shrink-0 text-xs text-muted-foreground">
                {when}
              </span>
            ) : null}
          </div>
          <p className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
            {label}
          </p>
          <p
            className={cn(
              "mt-1 text-sm whitespace-pre-wrap",
              !open && "line-clamp-2"
            )}
          >
            {message.text}
          </p>
        </div>
      </button>

      {open ? (
        <div className="flex flex-wrap gap-2 pl-11">
          {message.type === "friend-request" && pending ? (
            <>
              <Button
                size="sm"
                onClick={() => run(acceptFriend(user.uid, message.fromUid))}
              >
                Accept
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => run(removeFriend(user.uid, message.fromUid))}
              >
                Decline
              </Button>
            </>
          ) : message.type === "friend-request" && isFriend ? (
            <p className="text-sm text-muted-foreground">
              You&apos;re friends.
            </p>
          ) : null}
          {message.type === "collective-invite" && message.collectiveId ? (
            <Link
              href={`/collectives/${message.collectiveId}`}
              className={buttonVariants({ size: "sm" })}
            >
              Open the collective
            </Link>
          ) : null}
          {message.type === "dungeon-invite" && message.dungeonId ? (
            <Link
              href={`/dungeons/${message.dungeonId}/join`}
              className={buttonVariants({ size: "sm" })}
            >
              Join the dungeon
            </Link>
          ) : null}
          {message.type !== "friend-request" && !fromSystem ? (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setReplying(!replying)}
            >
              Reply
            </Button>
          ) : null}
          {fromSystem ? (
            <Link
              href="/admin/support"
              className={buttonVariants({ size: "sm" })}
            >
              Open support requests
            </Link>
          ) : (
            <Link
              href={`/players/${message.fromUid}`}
              className={buttonVariants({ size: "sm", variant: "outline" })}
            >
              View profile
            </Link>
          )}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => run(deleteMessage(user, message.id))}
          >
            Delete
          </Button>
        </div>
      ) : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {replying ? (
        <div className="pl-11">
          <ComposeMessage
            from={{ uid: user.uid, name }}
            to={{ uid: message.fromUid, name: message.fromName }}
            onDone={() => setReplying(false)}
          />
        </div>
      ) : null}
    </li>
  )
}
