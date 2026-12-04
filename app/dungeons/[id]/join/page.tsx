"use client"

import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { arrayUnion, doc, getDoc, updateDoc } from "firebase/firestore"

import { Button } from "@/components/ui/button"
import { AppHeader } from "@/components/app-header"
import { useRequireAuth } from "@/hooks/use-require-auth"
import { db } from "@/lib/firebase"

/**
 * Invite link target (`/dungeons/{id}/join`). The visitor can't read the
 * dungeon until they've joined (see firestore.rules), so this page just offers
 * a "Join" button that adds their uid to `players`, then sends them to the
 * dungeon. Picking a character to join with comes once characters exist.
 */
export default function JoinDungeonPage() {
  const { id } = useParams<{ id: string }>()
  const { user, loading } = useRequireAuth()
  const router = useRouter()
  const [joining, setJoining] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login")
    }
  }, [loading, user, router])

  // If the visitor can already read the dungeon (they're its master or have
  // already joined), skip straight to it. Non-members get a permission error
  // here, which just means "show the join button".
  useEffect(() => {
    if (!user || !id) return
    getDoc(doc(db, "dungeons", id))
      .then((snapshot) => {
        if (snapshot.exists()) router.replace(`/dungeons/${id}`)
      })
      .catch(() => {})
  }, [user, id, router])

  async function join() {
    if (!user) return
    setJoining(true)
    setError(null)
    try {
      await updateDoc(doc(db, "dungeons", id), {
        players: arrayUnion(user.uid),
        // Joining saves a template preview (lib/dungeon-draft.ts).
        draft: false,
      })
      router.push(`/dungeons/${id}`)
    } catch (err) {
      // Denied if the dungeon doesn't exist, or the user is its master.
      setError(
        err instanceof Error
          ? err.message
          : "Couldn't join this dungeon. Check the invite link."
      )
      setJoining(false)
    }
  }

  if (loading || !user) {
    return (
      <div className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">
        Loading…
      </div>
    )
  }

  return (
    <div className="flex min-h-svh flex-col">
      <AppHeader user={user} />
      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-4 px-6 py-8">
        <h1 className="font-heading text-2xl font-semibold">
          You&apos;ve been invited to a dungeon
        </h1>
        <p className="text-sm text-muted-foreground">
          Join to see the world your DM has built. Choosing a character to bring
          along is coming soon.
        </p>
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <div className="flex gap-2">
          <Button onClick={join} disabled={joining}>
            {joining ? "Joining…" : "Join dungeon"}
          </Button>
          <Link
            href="/dungeons"
            className="inline-flex h-9 items-center rounded-md border border-border px-3 text-sm font-medium hover:bg-muted"
          >
            Not now
          </Link>
        </div>
      </main>
    </div>
  )
}
