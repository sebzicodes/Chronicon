"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import type { User } from "firebase/auth"

import { PersonAvatar, PersonName } from "@/components/person"
import { ProfileLink } from "@/components/profile-link"
import { Button } from "@/components/ui/button"
import { useFriendships } from "@/hooks/use-friendships"
import {
  inviteToCollective,
  joinCollective,
  leaveCollective,
  removeMember,
  type Collective,
} from "@/lib/collectives"

/**
 * A collective's Party: its members (owner first), with Remove for the
 * owner and Leave for everyone else, plus Invite friends for members.
 */
export function CollectiveParty({
  user,
  me,
  collective,
}: {
  user: User
  me: { uid: string; name: string }
  collective: Collective
}) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [inviting, setInviting] = useState(false)
  const isOwner = collective.owner === user.uid
  const isMember = collective.members.includes(user.uid)
  const members = [...collective.members].sort((a, b) =>
    a === collective.owner
      ? -1
      : b === collective.owner
        ? 1
        : (collective.memberNames[a] ?? "").localeCompare(
            collective.memberNames[b] ?? ""
          )
  )

  function run(promise: Promise<unknown>) {
    setError(null)
    promise.catch((err) =>
      setError(err instanceof Error ? err.message : "Something went wrong.")
    )
  }

  return (
    <section className="sec-section sec-top accent-teal flex flex-col gap-4 rounded-xl border border-border bg-card p-6 text-card-foreground">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-heading text-lg font-semibold">
          Party ({collective.members.length})
        </h2>
        {isMember ? (
          <Button
            size="sm"
            variant={inviting ? "default" : "outline"}
            onClick={() => setInviting(!inviting)}
          >
            {inviting ? "Done inviting" : "Invite friends"}
          </Button>
        ) : null}
      </div>

      {inviting ? (
        <InviteFriends user={user} me={me} collective={collective} />
      ) : null}

      <ul className="flex flex-col divide-y divide-border">
        {members.map((uid) => {
          const name = collective.memberNames[uid] || "Adventurer"
          return (
            <li key={uid} className="flex items-center gap-3 py-3">
              <ProfileLink uid={uid} className="flex-1">
                <PersonAvatar uid={uid} fallback={name} />
                <span className="truncate font-medium">
                  <PersonName uid={uid} fallback={name} />
                  {uid === user.uid ? " (you)" : ""}
                </span>
              </ProfileLink>
              {uid === collective.owner ? (
                <span className="rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">
                  Owner
                </span>
              ) : isOwner ? (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    if (window.confirm(`Remove ${name} from the collective?`))
                      run(removeMember(collective.id, uid))
                  }}
                >
                  Remove
                </Button>
              ) : uid === user.uid ? (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    if (!window.confirm(`Leave ${collective.name}?`)) return
                    run(
                      leaveCollective(collective.id, user.uid).then(() => {
                        if (collective.privacy === "private")
                          router.replace("/collectives")
                      })
                    )
                  }}
                >
                  Leave
                </Button>
              ) : null}
            </li>
          )
        })}
      </ul>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </section>
  )
}

/** Join button for someone looking at a collective they're not in. */
export function JoinCollective({
  me,
  collective,
}: {
  me: { uid: string; name: string }
  collective: Collective
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const canJoin =
    collective.privacy === "public" || collective.invited.includes(me.uid)
  if (!canJoin) return null
  return (
    <div className="flex flex-col gap-1">
      <Button
        className="self-start"
        disabled={busy}
        onClick={() => {
          setBusy(true)
          setError(null)
          joinCollective(collective.id, me)
            .catch((err) =>
              setError(err instanceof Error ? err.message : "Couldn't join.")
            )
            .finally(() => setBusy(false))
        }}
      >
        {busy
          ? "Joining…"
          : collective.invited.includes(me.uid)
            ? "Accept invite & join"
            : "Join collective"}
      </Button>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  )
}

function InviteFriends({
  user,
  me,
  collective,
}: {
  user: User
  me: { uid: string; name: string }
  collective: Collective
}) {
  const friendships = useFriendships(user.uid)
  const [sent, setSent] = useState<
    Record<string, "sending" | "sent" | "failed">
  >({})
  const friends =
    friendships?.friendships.filter((f) => f.status === "accepted") ?? []

  if (!friendships)
    return <p className="text-sm text-muted-foreground">Loading friends…</p>
  if (friends.length === 0)
    return (
      <p className="text-sm text-muted-foreground">
        Add friends on the Friends page to invite them.
      </p>
    )

  return (
    <ul className="flex flex-col divide-y divide-border rounded-lg border border-dashed border-border px-3">
      {friends.map((f) => {
        const state = sent[f.uid]
        const isIn = collective.members.includes(f.uid)
        const wasInvited = collective.invited.includes(f.uid)
        return (
          <li key={f.uid} className="flex items-center gap-3 py-2">
            <PersonAvatar
              uid={f.uid}
              fallback={f.name}
              className="size-8 text-xs"
            />
            <span className="min-w-0 flex-1 truncate text-sm">
              <PersonName uid={f.uid} fallback={f.name} />
            </span>
            {isIn ? (
              <span className="text-xs text-muted-foreground">Member</span>
            ) : state === "sent" || (wasInvited && !state) ? (
              <span className="text-xs text-muted-foreground">Invited</span>
            ) : (
              <Button
                size="sm"
                variant="outline"
                disabled={state === "sending"}
                onClick={() => {
                  setSent((s) => ({ ...s, [f.uid]: "sending" }))
                  inviteToCollective(collective, me, f)
                    .then(() => setSent((s) => ({ ...s, [f.uid]: "sent" })))
                    .catch(() => setSent((s) => ({ ...s, [f.uid]: "failed" })))
                }}
              >
                {state === "failed"
                  ? "Try again"
                  : state === "sending"
                    ? "Inviting…"
                    : "Invite"}
              </Button>
            )}
          </li>
        )
      })}
    </ul>
  )
}
