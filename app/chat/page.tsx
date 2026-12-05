"use client"

import { BubbleChatIcon } from "@hugeicons/core-free-icons"
import Link from "next/link"
import type { User } from "firebase/auth"

import { PersonAvatar, PersonName } from "@/components/person"
import { AppPage, PageTitle } from "@/components/app-page"
import { NotificationsToggle } from "@/components/notifications-toggle"
import { useChats } from "@/hooks/use-chats"
import { useFriendships } from "@/hooks/use-friendships"
import { cn } from "@/lib/utils"

/** A short one-line preview of the last message. */
function preview(text: string) {
  const line = text.replace(/\s+/g, " ").trim()
  return line.length > 80 ? `${line.slice(0, 80).trimEnd()}…` : line
}

function when(ms: number | undefined) {
  if (!ms) return ""
  const date = new Date(ms)
  const today = new Date()
  return date.toDateString() === today.toDateString()
    ? date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })
    : date.toLocaleDateString(undefined, { month: "short", day: "numeric" })
}

/**
 * Messaging Lounge: every conversation, most recent first (unread in
 * bold), each with a short preview of the last message, then friends you
 * haven't talked to yet. Messaging is between friends only.
 */
export default function ChatPage() {
  return (
    <AppPage back={{ href: "/friends", label: "Friends" }} accent="sky">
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

  // One list: conversations (newest first), then friends you haven't
  // talked to yet.
  const rows = [
    ...(chats?.chats ?? []).map((chat) => ({
      uid: chat.uid,
      name: chat.name,
      chat,
    })),
    ...fresh.map((f) => ({ uid: f.uid, name: f.name, chat: null })),
  ]

  return (
    <>
      <PageTitle
        icon={BubbleChatIcon}
        title="Messaging Lounge"
        description="Talk with your party between sessions."
      />
      <section className="sec-section sec-top accent-sky rounded-xl border border-border bg-card p-4">
        <NotificationsToggle uid={user.uid} />
      </section>
      {chats?.error ? (
        <p className="text-sm text-destructive">{chats.error}</p>
      ) : null}

      {!chats || !friendships ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          The Lounge is for friends.{" "}
          <Link href="/friends" className="underline">
            Find players and add friends
          </Link>{" "}
          to start talking.
        </p>
      ) : (
        <ul className="slot-list">
          {rows.map(({ uid, name, chat }) => (
            <li key={uid}>
              <Link
                href={`/chat/${uid}`}
                className="flex items-center gap-3 px-4 py-3"
              >
                <PersonAvatar uid={uid} fallback={name} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p
                      className={cn(
                        "truncate",
                        chat?.unread ? "font-semibold" : "font-medium"
                      )}
                    >
                      {chat?.unread ? (
                        <span
                          aria-label="Unread"
                          className="mr-1.5 inline-block size-2 rounded-full bg-primary"
                        />
                      ) : null}
                      <PersonName uid={uid} fallback={name} />
                    </p>
                    {chat ? (
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {when(chat.updatedAt?.toMillis())}
                      </span>
                    ) : null}
                  </div>
                  <p
                    className={cn(
                      "truncate text-sm",
                      chat?.unread ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {chat ? (
                      <>
                        {chat.lastFrom === user.uid ? "You: " : ""}
                        {preview(chat.lastText)}
                      </>
                    ) : (
                      <span className="italic">
                        No messages yet. Say hello!
                      </span>
                    )}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
