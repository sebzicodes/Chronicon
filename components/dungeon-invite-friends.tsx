"use client"

import Link from "next/link"
import { useState } from "react"
import type { User } from "firebase/auth"

import { FriendsList } from "@/components/friends-list"
import { Button } from "@/components/ui/button"
import { ensureNamesChecked } from "@/lib/api"
import { useProfile } from "@/hooks/use-profile"
import { sendToInbox } from "@/lib/inbox"
import { publicNameFor } from "@/lib/profile"

/**
 * The lobby's "Invite friends" section (DM only, above Begin the
 * Adventure): the DM's friends, each with an Invite button that drops a
 * dungeon invite in their inbox. The invite's Join button opens the
 * dungeon's join page.
 */
export function DungeonInviteFriends({
  user,
  dungeonId,
  dungeonName,
  players,
  bare = false,
}: {
  user: User
  dungeonId: string
  dungeonName: string
  /** uids already in the dungeon. */
  players: string[]
  /** Inside the lobby's accordion: no card, no title (the header has it). */
  bare?: boolean
}) {
  const { profile } = useProfile(user.uid)
  const name = publicNameFor(user, profile)
  // Per friend: sending, sent, or failed (this visit only).
  const [sent, setSent] = useState<
    Record<string, "sending" | "sent" | "failed">
  >({})

  async function invite(friend: { uid: string; name: string }) {
    setSent((prev) => ({ ...prev, [friend.uid]: "sending" }))
    try {
      // Invites carry the dungeon's name: the server checks it first
      // (firestore.rules require its stamp).
      await ensureNamesChecked("dungeons", dungeonId)
      await sendToInbox({ uid: user.uid, name }, friend.uid, {
        type: "dungeon-invite",
        text: `${name} invited you to play in ${dungeonName}.`,
        dungeonId,
        dungeonName,
      })
      setSent((prev) => ({ ...prev, [friend.uid]: "sent" }))
    } catch {
      setSent((prev) => ({ ...prev, [friend.uid]: "failed" }))
    }
  }

  return (
    <section
      id={bare ? undefined : "invite-friends"}
      className={
        bare
          ? "flex flex-col gap-4"
          : "flex scroll-mt-6 flex-col gap-4 rounded-xl border border-border bg-card p-6"
      }
    >
      <div>
        {bare ? null : (
          <h2 className="font-heading text-lg font-semibold">Invite friends</h2>
        )}
        <p className="mt-1 text-sm text-muted-foreground">
          Send an invite to a friend&apos;s inbox. They join with one tap.
        </p>
      </div>
      <FriendsList
        user={user}
        name={name}
        showPending={false}
        empty="No friends yet."
        action={(friend) => {
          if (players.includes(friend.uid))
            return <span className="text-xs text-muted-foreground">Joined</span>
          const state = sent[friend.uid]
          return (
            <Button
              size="sm"
              variant={state === "sent" ? "ghost" : "outline"}
              disabled={state === "sending" || state === "sent"}
              onClick={() => invite(friend)}
            >
              {state === "sending"
                ? "Sending…"
                : state === "sent"
                  ? "Invited"
                  : state === "failed"
                    ? "Try again"
                    : "Invite"}
            </Button>
          )
        }}
      />
      <p className="text-xs text-muted-foreground">
        Find more people on the{" "}
        <Link href="/friends" className="underline">
          Friends
        </Link>{" "}
        page, or share the invite link above.
      </p>
    </section>
  )
}
