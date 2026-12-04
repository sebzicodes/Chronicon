"use client"

import Link from "next/link"
import { useState } from "react"
import type { User } from "firebase/auth"

import { PersonAvatar, PersonName } from "@/components/person"
import { ComposeMessage } from "@/components/compose-message"
import { Button, buttonVariants } from "@/components/ui/button"
import { ProfileLink } from "@/components/profile-link"
import { useFriendships } from "@/hooks/use-friendships"
import { acceptFriend, removeFriend, type Friendship } from "@/lib/friends"

/**
 * The user's friends and pending requests. Friends can be messaged or
 * removed; incoming requests accepted or declined; outgoing ones cancelled.
 * `action` replaces the default buttons on accepted friends (the dungeon
 * lobby uses it for "Invite").
 */
export function FriendsList({
  user,
  name,
  action,
  showPending = true,
  empty = "No friends yet. Find people with Search and add them.",
}: {
  user: User
  name: string
  action?: (friend: Friendship) => React.ReactNode
  showPending?: boolean
  empty?: string
}) {
  const state = useFriendships(user.uid)
  const [composing, setComposing] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  function run(promise: Promise<unknown>) {
    setError(null)
    promise.catch((err) =>
      setError(err instanceof Error ? err.message : "Something went wrong.")
    )
  }

  if (!state) return <p className="text-sm text-muted-foreground">Loading…</p>
  const friends = state.friendships.filter((f) => f.status === "accepted")
  const incoming = state.friendships.filter(
    (f) => f.status === "pending" && !f.outgoing
  )
  const outgoing = state.friendships.filter(
    (f) => f.status === "pending" && f.outgoing
  )

  return (
    <div className="flex flex-col gap-4">
      {state.error ? (
        <p className="text-sm text-destructive">{state.error}</p>
      ) : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      {showPending && incoming.length > 0 ? (
        <Group title="Friend requests">
          {incoming.map((f) => (
            <Row key={f.id} friend={f}>
              <Button
                size="sm"
                onClick={() => run(acceptFriend(user.uid, f.uid))}
              >
                Accept
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => run(removeFriend(user.uid, f.uid))}
              >
                Decline
              </Button>
            </Row>
          ))}
        </Group>
      ) : null}

      {friends.length === 0 ? (
        <p className="text-sm text-muted-foreground">{empty}</p>
      ) : (
        <Group title={showPending ? "Friends" : undefined}>
          {friends.map((f) => (
            <li key={f.id} className="flex flex-col gap-2 py-3">
              <Row friend={f} bare>
                {action ? (
                  action(f)
                ) : (
                  <>
                    <Link
                      href={`/chat/${f.uid}`}
                      className={buttonVariants({ size: "sm" })}
                    >
                      Message
                    </Link>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setComposing(composing === f.id ? null : f.id)
                      }
                    >
                      Note
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        if (window.confirm(`Remove ${f.name} as a friend?`))
                          run(removeFriend(user.uid, f.uid))
                      }}
                    >
                      Remove
                    </Button>
                  </>
                )}
              </Row>
              {composing === f.id ? (
                <ComposeMessage
                  from={{ uid: user.uid, name }}
                  to={{ uid: f.uid, name: f.name }}
                  onDone={() => setComposing(null)}
                />
              ) : null}
            </li>
          ))}
        </Group>
      )}

      {showPending && outgoing.length > 0 ? (
        <Group title="Sent requests">
          {outgoing.map((f) => (
            <Row key={f.id} friend={f}>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => run(removeFriend(user.uid, f.uid))}
              >
                Cancel
              </Button>
            </Row>
          ))}
        </Group>
      ) : null}
    </div>
  )
}

function Group({
  title,
  children,
}: {
  title?: string
  children: React.ReactNode
}) {
  return (
    <div>
      {title ? (
        <p className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
          {title}
        </p>
      ) : null}
      <ul className="flex flex-col divide-y divide-border">{children}</ul>
    </div>
  )
}

function Row({
  friend,
  bare = false,
  children,
}: {
  friend: Friendship
  /** Inside an existing <li>. */
  bare?: boolean
  children: React.ReactNode
}) {
  const content = (
    <div className="flex items-center gap-3">
      <ProfileLink uid={friend.uid} className="flex-1">
        <PersonAvatar uid={friend.uid} fallback={friend.name} />
        <p className="min-w-0 truncate font-medium">
          <PersonName uid={friend.uid} fallback={friend.name} />
        </p>
      </ProfileLink>
      <div className="flex shrink-0 gap-1">{children}</div>
    </div>
  )
  return bare ? content : <li className="py-3">{content}</li>
}
