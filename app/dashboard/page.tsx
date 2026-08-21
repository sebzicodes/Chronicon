"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { signOut } from "firebase/auth"
import {
  collection,
  onSnapshot,
  query,
  where,
  type Timestamp,
} from "firebase/firestore"

import { CreateDungeonDialog } from "@/components/create-dungeon-dialog"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/use-auth"
import { auth, db } from "@/lib/firebase"

type Dungeon = {
  id: string
  name: string
  master: string
  createdAt: Timestamp | null
}

export default function DashboardPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dungeons, setDungeons] = useState<Dungeon[]>([])
  const [dungeonsError, setDungeonsError] = useState<string | null>(null)

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login")
    }
  }, [loading, user, router])

  // Live query: every dungeon this signed-in user is the master of. This is
  // exactly the "master == uid" lookup the Firestore rules are built around
  // — see documentation/firestore-schema.md. Deliberately no `orderBy` here:
  // combining it with the `where` above needs a composite index, and this
  // sorts client-side instead so there's nothing to create/wait on during
  // early dev. Swap back to a server-side `orderBy` once dungeon lists are
  // big enough that client-side sort/pagination stops making sense.
  useEffect(() => {
    if (!user) {
      setDungeons([])
      return
    }

    const dungeonsQuery = query(
      collection(db, "dungeons"),
      where("master", "==", user.uid)
    )

    const unsubscribe = onSnapshot(
      dungeonsQuery,
      (snapshot) => {
        setDungeonsError(null)
        setDungeons(
          snapshot.docs
            .map((doc) => ({
              id: doc.id,
              name: doc.data().name as string,
              master: doc.data().master as string,
              createdAt:
                (doc.data().createdAt as Timestamp | undefined) ?? null,
            }))
            .sort(
              (a, b) =>
                (b.createdAt?.toMillis() ?? 0) -
                (a.createdAt?.toMillis() ?? 0)
            )
        )
      },
      (err) => {
        setDungeonsError(err.message)
      }
    )

    return unsubscribe
  }, [user])

  if (loading || !user) {
    return (
      <div className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">
        Loading…
      </div>
    )
  }

  return (
    <div className="mx-auto flex min-h-svh max-w-3xl flex-col gap-6 px-6 py-16">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-semibold">Dashboard</h1>
        <Button variant="outline" onClick={() => signOut(auth)}>
          Sign out
        </Button>
      </div>
      <p className="text-muted-foreground">
        Welcome back, {user.email}. This is a placeholder — characters,
        session tools, and more will live here.
      </p>

      <div className="flex items-center justify-between rounded-xl border border-border bg-card p-6">
        <div>
          <h2 className="font-heading text-lg font-semibold">
            Your dungeons
          </h2>
          <p className="text-sm text-muted-foreground">
            {dungeons.length === 0
              ? "You haven't created a dungeon yet."
              : `${dungeons.length} dungeon${dungeons.length === 1 ? "" : "s"} so far.`}
          </p>
        </div>
        <Button onClick={() => setDialogOpen(true)}>Create dungeon</Button>
      </div>

      {dungeonsError ? (
        <p className="text-sm text-destructive">{dungeonsError}</p>
      ) : dungeons.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {dungeons.map((dungeon) => (
            <li key={dungeon.id}>
              <Link
                href={`/dungeons/${dungeon.id}`}
                className="block rounded-lg border border-border bg-card px-4 py-3 text-sm transition-colors hover:bg-muted"
              >
                {dungeon.name}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}

      <CreateDungeonDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  )
}
