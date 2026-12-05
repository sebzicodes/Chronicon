"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { useEffect, useState } from "react"
import type { User } from "firebase/auth"
import { doc, onSnapshot } from "firebase/firestore"

import { AppPage } from "@/components/app-page"
import { BlockButton } from "@/components/block-button"
import { ReportButton } from "@/components/report-button"
import { ComposeMessage } from "@/components/compose-message"
import { ProfileCollectives } from "@/components/profile-collectives"
import { Button } from "@/components/ui/button"
import { SocialLinksList } from "@/components/social-links"
import { PersonAvatar } from "@/components/person"
import { ProfileMeta } from "@/components/user-search"
import { useFriendships } from "@/hooks/use-friendships"
import { usePublicName, usePhoto } from "@/hooks/use-handle"
import { useProfile } from "@/hooks/use-profile"
import { db } from "@/lib/firebase"
import { requestFriend } from "@/lib/friends"
import {
  publicNameFor,
  readDirectoryEntry,
  type DirectoryEntry,
} from "@/lib/profile"

/**
 * Someone else's profile. Only what they've made public shows: a public
 * profile's directory listing (name, @username, experience, city, bio,
 * tags). A private profile shows just the name you already know them by
 * (from your friendship) and says it's private.
 */
export default function PlayerProfilePage() {
  return (
    <AppPage back={{ href: "/friends", label: "Friends" }} accent="teal">
      {(user) => <PlayerProfile user={user} />}
    </AppPage>
  )
}

function PlayerProfile({ user }: { user: User }) {
  const { uid } = useParams<{ uid: string }>()
  const { profile: myProfile } = useProfile(user.uid)
  const friendships = useFriendships(user.uid)
  const [listing, setListing] = useState<{
    uid: string
    entry: DirectoryEntry | null
  } | null>(null)

  const knownName =
    (listing?.uid === uid ? listing.entry?.displayName : undefined) ||
    friendships?.friendships.find((f) => f.uid === uid)?.name ||
    "Private profile"
  const publicName = usePublicName(uid, knownName)

  useEffect(() => {
    return onSnapshot(
      doc(db, "directory", uid),
      (snapshot) =>
        setListing({
          uid,
          entry: snapshot.exists()
            ? readDirectoryEntry(snapshot.id, snapshot.data())
            : null,
        }),
      () => setListing({ uid, entry: null })
    )
  }, [uid])

  if (uid === user.uid) {
    return (
      <p className="text-sm text-muted-foreground">
        This is you.{" "}
        <Link href="/profile" className="underline">
          Open your profile
        </Link>{" "}
        to edit it. Others see only what you&apos;ve made public.
      </p>
    )
  }

  const current = listing?.uid === uid ? listing : null
  if (!current || !friendships)
    return <p className="text-sm text-muted-foreground">Loading…</p>

  const friendship = friendships.friendships.find((f) => f.uid === uid)
  const entry = current.entry
  const name = publicName
  const me = { uid: user.uid, name: publicNameFor(user, myProfile) }

  return (
    <>
      <section className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
        <PersonAvatar uid={uid} fallback={name} className="size-24 text-3xl" />
        <div className="min-w-0">
          <h1 className="font-heading text-3xl font-semibold tracking-tight break-words">
            {name}
          </h1>
          {entry ? (
            <div className="mt-1">
              <ProfileMeta entry={entry} />
            </div>
          ) : null}
          <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
            <FriendAction
              me={me}
              them={{ uid, name }}
              status={friendship?.status ?? null}
              canRequest={Boolean(entry)}
            />
          </div>
        </div>
      </section>

      {entry ? (
        <section className="sec-section sec-top flex flex-col gap-6 rounded-xl border border-border bg-card p-6 text-card-foreground">
          <div>
            <h2 className="text-sm font-semibold">Bio</h2>
            <p className="mt-2 text-sm whitespace-pre-wrap">
              {entry.bio || (
                <span className="text-muted-foreground">No bio yet.</span>
              )}
            </p>
          </div>
          {entry.links.length ? (
            <div>
              <h2 className="text-sm font-semibold">Links</h2>
              <div className="mt-2">
                <SocialLinksList links={entry.links} />
              </div>
            </div>
          ) : null}
          {entry.tags.length ? (
            <div>
              <h2 className="text-sm font-semibold">Tags</h2>
              <ul className="mt-2 flex flex-wrap gap-2">
                {entry.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-full border border-border px-3 py-1 text-xs"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ) : (
        <p className="rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">
          {friendship
            ? `${name} keeps their profile private. Only their name is shown.`
            : "This profile is private, or doesn't exist."}
        </p>
      )}

      <ProfileCollectives uid={uid} me={user.uid} />

      {friendship?.status === "accepted" ? (
        <section className="sec-section sec-top accent-sky flex flex-col gap-3 rounded-xl border border-border bg-card p-6">
          <h2 className="text-sm font-semibold">Send a message</h2>
          <ComposeMessage from={me} to={{ uid, name }} onDone={() => {}} />
        </section>
      ) : null}

      <SafetyActions me={user.uid} uid={uid} name={name} />
    </>
  )
}

/** Report their profile or photo, or block them (documentation/moderation.md). */
function SafetyActions({
  me,
  uid,
  name,
}: {
  me: string
  uid: string
  name: string
}) {
  const photo = usePhoto(uid)
  return (
    <section className="flex flex-col gap-1 border-t border-border pt-4">
      <ReportButton
        kind="profile"
        path={`users/${uid}`}
        label="Report this profile"
      />
      {photo ? (
        <ReportButton
          kind="photo"
          path={`handles/${uid}`}
          label="Report their profile picture"
        />
      ) : null}
      <BlockButton me={me} uid={uid} name={name} />
    </section>
  )
}

function FriendAction({
  me,
  them,
  status,
  canRequest,
}: {
  me: { uid: string; name: string }
  them: { uid: string; name: string }
  status: "pending" | "accepted" | null
  canRequest: boolean
}) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">(
    "idle"
  )
  if (status === "accepted")
    return <span className="text-sm text-muted-foreground">Friends</span>
  if (status === "pending" || state === "sent")
    return (
      <span className="text-sm text-muted-foreground">Request pending</span>
    )
  if (!canRequest) return null
  return (
    <Button
      size="sm"
      disabled={state === "sending"}
      onClick={() => {
        setState("sending")
        requestFriend(me, them)
          .then(() => setState("sent"))
          .catch(() => setState("failed"))
      }}
    >
      {state === "failed"
        ? "Try again"
        : state === "sending"
          ? "Sending…"
          : "Add friend"}
    </Button>
  )
}
