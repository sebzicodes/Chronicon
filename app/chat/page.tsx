"use client"

import Link from "next/link"
import type { User } from "firebase/auth"

import { PersonAvatar, PersonName } from "@/components/person"
import { AppPage, PageTitle } from "@/components/app-page"
import { useChats } from "@/hooks/use-chats"
import { useFriendships } from "@/hooks/use-friendships"
import { cn } from "@/lib/utils"

function when(ms: number | undefined) {
  if (!ms) return ""
  const date = new Date(ms)
  const today = new Date()
  return date.toDateString() === today.toDateString()
    ? date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })
    : date.toLocaleDateString(undefined, { month: "short", day: "numeric" })
}

/**
 * Chat dashboard: conversations, most recent first (unread in bold), and
 * friends you haven't talked to yet. Chat is between friends only.
 */
export default function ChatPage() {
  return (
    <AppPage back={{ href: "/friends", label: "Friends" }}>
      {(user) => <Chats user={user} />}
    </AppPage>
  )
}

function Chats({ user }: { user: User }) {
  const chats = useChats(user.uid)
  const friendships = useFriendships(user.uid)
  const friends =
    friendships?.friendships.filter((f) => f.status === "accepted") ?? []
  const fresh = friends.filter(
    (f) => !chats?.chats.some((c) => c.uid === f.uid)
  )

  return (
    <>
      <PageTitle
        title="Chat"
        description="Talk with your party between sessions."
      />
      {chats?.error ? (
        <p className="text-sm text-destructive">{chats.error}</p>
      ) : null}

      <section className="flex flex-col gap-2">
        <h2 className="text-sm font-semibold">Conversations</h2>
        {!chats ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : chats.chats.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No conversations yet. Start one with a friend below.
          </p>
        ) : (
          <ul className="flex flex-col divide-y divide-border rounded-xl border border-border bg-card">
            {chats.chats.map((chat) => (
              <li key={chat.id}>
                <Link
                  href={`/chat/${chat.uid}`}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-muted"
                >
                  <PersonAvatar uid={chat.uid} fallback={chat.name} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p
                        className={cn(
                          "truncate",
                          chat.unread ? "font-semibold" : "font-medium"
                        )}
                      >
                        {chat.unread ? (
                          <span
                            aria-label="Unread"
                            className="mr-1.5 inline-block size-2 rounded-full bg-primary"
                          />
                        ) : null}
                        <PersonName uid={chat.uid} fallback={chat.name} />
                      </p>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {when(chat.updatedAt?.toMillis())}
                      </span>
                    </div>
                    <p
                      className={cn(
                        "truncate text-sm",
                        chat.unread
                          ? "text-foreground"
                          : "text-muted-foreground"
                      )}
                    >
                      {chat.lastFrom === user.uid ? "You: " : ""}
                      {chat.lastText}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-sm font-semibold">Start a conversation</h2>
        {!friendships ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : friends.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Chat is between friends.{" "}
            <Link href="/friends" className="underline">
              Find players and add friends
            </Link>{" "}
            to start talking.
          </p>
        ) : fresh.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            You&apos;re already talking with all your friends.
          </p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {fresh.map((f) => (
              <li key={f.uid}>
                <Link
                  href={`/chat/${f.uid}`}
                  className="flex items-center gap-2 rounded-full border border-border py-1 pr-3 pl-1 text-sm hover:bg-muted"
                >
                  <PersonAvatar
                    uid={f.uid}
                    fallback={f.name}
                    className="size-7 text-xs"
                  />
                  <PersonName uid={f.uid} fallback={f.name} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
