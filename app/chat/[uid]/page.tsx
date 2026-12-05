"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { useEffect, useRef, useState, type FormEvent } from "react"
import type { User } from "firebase/auth"

import { AppPage } from "@/components/app-page"
import { textareaClass } from "@/components/form-fields"
import { ProfileLink } from "@/components/profile-link"
import { BlockButton } from "@/components/block-button"
import { ReportButton } from "@/components/report-button"
import { Button } from "@/components/ui/button"
import { PersonAvatar } from "@/components/person"
import { useChatMessages, useChats } from "@/hooks/use-chats"
import { usePublicName } from "@/hooks/use-handle"
import { useFriendships } from "@/hooks/use-friendships"
import { useProfile } from "@/hooks/use-profile"
import {
  CHAT_MESSAGE_MAX,
  chatId,
  markChatRead,
  sendChatMessage,
} from "@/lib/chat"
import { publicNameFor } from "@/lib/profile"
import { cn } from "@/lib/utils"

/** One conversation with a friend: messages live, composer at the bottom. */
export default function ChatThreadPage() {
  return (
    <AppPage back={{ href: "/chat", label: "Messaging Lounge" }} accent="sky">
      {(user) => <Thread user={user} />}
    </AppPage>
  )
}

function Thread({ user }: { user: User }) {
  const { uid } = useParams<{ uid: string }>()
  const id = chatId(user.uid, uid)
  const { profile } = useProfile(user.uid)
  const me = { uid: user.uid, name: publicNameFor(user, profile) }
  const friendships = useFriendships(user.uid)
  const friendship = friendships?.friendships.find((f) => f.uid === uid)
  const chat = useChats(user.uid)?.chats.find((c) => c.id === id)
  const messages = useChatMessages(id)
  const [text, setText] = useState("")
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const endRef = useRef<HTMLDivElement>(null)
  const name = usePublicName(uid, friendship?.name ?? chat?.name ?? "…")
  const isFriend = friendship?.status === "accepted"

  // Keep the newest message in view.
  const count = messages?.messages.length ?? 0
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" })
  }, [count])

  // Opening the thread (or a new message arriving) marks it read.
  const unread = chat?.unread ?? false
  useEffect(() => {
    if (unread) markChatRead(user.uid, id).catch(() => {})
  }, [unread, user.uid, id])

  // Their message tapped to show Report under it.
  const [selected, setSelected] = useState<string | null>(null)

  async function send(event?: FormEvent) {
    event?.preventDefault()
    if (!text.trim() || sending) return
    setSending(true)
    setError(null)
    try {
      await sendChatMessage(me, { uid, name }, text)
      setText("")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't send.")
    } finally {
      setSending(false)
    }
  }

  if (uid === user.uid)
    return <p className="text-sm text-muted-foreground">That&apos;s you.</p>

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ProfileLink uid={uid} className="self-start">
          <PersonAvatar uid={uid} fallback={name} />
          <span className="font-heading text-xl font-semibold">{name}</span>
        </ProfileLink>
        <BlockButton me={user.uid} uid={uid} name={name} />
      </div>

      <div className="flex flex-1 flex-col gap-2">
        {!messages ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : messages.messages.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No messages yet. Say hello.
          </p>
        ) : (
          messages.messages.map((m, i) => {
            const mine = m.from === user.uid
            const prev = messages.messages[i - 1]
            const showTime =
              !prev ||
              !m.createdAt ||
              !prev.createdAt ||
              m.createdAt.toMillis() - prev.createdAt.toMillis() > 15 * 60_000
            return (
              <div
                key={m.id}
                className={cn(
                  "flex flex-col",
                  mine ? "items-end" : "items-start"
                )}
              >
                {showTime && m.createdAt ? (
                  <p className="my-1 self-center text-[11px] text-muted-foreground">
                    {m.createdAt.toDate().toLocaleString(undefined, {
                      month: "short",
                      day: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </p>
                ) : null}
                <p
                  onClick={
                    mine
                      ? undefined
                      : () => setSelected(selected === m.id ? null : m.id)
                  }
                  className={cn(
                    "max-w-[80%] rounded-2xl px-3.5 py-2 text-sm break-words whitespace-pre-wrap",
                    mine
                      ? "rounded-br-sm bg-primary text-primary-foreground"
                      : "cursor-pointer rounded-bl-sm bg-muted"
                  )}
                >
                  {m.text}
                </p>
                {!mine && selected === m.id ? (
                  <ReportButton
                    kind="message"
                    path={`chats/${id}/messages/${m.id}`}
                    label="Report this message"
                    className="mt-1"
                  />
                ) : null}
              </div>
            )
          })
        )}
        <div ref={endRef} />
      </div>

      {friendships && !isFriend ? (
        <p className="rounded-lg border border-dashed border-border p-3 text-sm text-muted-foreground">
          You can only chat with friends.{" "}
          <Link href={`/players/${uid}`} className="underline">
            View their profile
          </Link>
          .
        </p>
      ) : (
        <form
          onSubmit={send}
          className="sticky bottom-0 -mx-4 flex items-end gap-2 border-t border-border bg-background/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6"
        >
          <textarea
            aria-label={`Message ${name}`}
            rows={1}
            maxLength={CHAT_MESSAGE_MAX}
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              // Enter sends; Shift+Enter makes a new line.
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault()
                void send()
              }
            }}
            placeholder="Message…"
            className={cn(textareaClass, "max-h-40 min-h-10 resize-none")}
          />
          <Button type="submit" disabled={sending || !text.trim()}>
            Send
          </Button>
        </form>
      )}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  )
}
