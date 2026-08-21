"use client"

import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useEffect, useState, type FormEvent } from "react"
import { doc, onSnapshot, updateDoc } from "firebase/firestore"

import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/use-auth"
import { db } from "@/lib/firebase"

const inputClass =
  "h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

type DungeonDoc = {
  name: string
  master: string
}

export default function DungeonDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { user, loading } = useAuth()
  const router = useRouter()

  const [dungeon, setDungeon] = useState<DungeonDoc | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [editing, setEditing] = useState(false)
  const [name, setName] = useState("")
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login")
    }
  }, [loading, user, router])

  useEffect(() => {
    if (!user || !id) return

    const dungeonRef = doc(db, "dungeons", id)
    const unsubscribe = onSnapshot(
      dungeonRef,
      (snapshot) => {
        if (!snapshot.exists()) {
          setNotFound(true)
          return
        }
        setDungeon(snapshot.data() as DungeonDoc)
      },
      (err) => {
        // Most likely cause: this dungeon's `master` isn't the signed-in
        // user, so firestore.rules denies the read.
        setLoadError(err.message)
      }
    )

    return unsubscribe
  }, [user, id])

  function startEditing() {
    if (!dungeon) return
    setName(dungeon.name)
    setSaveError(null)
    setEditing(true)
  }

  function cancelEditing() {
    setEditing(false)
    setSaveError(null)
  }

  async function onSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = name.trim()

    if (!trimmed) {
      setSaveError("Give your dungeon a name.")
      return
    }

    setSaveError(null)
    setSaving(true)

    try {
      await updateDoc(doc(db, "dungeons", id), { name: trimmed })
      setEditing(false)
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Something went wrong.")
    } finally {
      setSaving(false)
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
    <div className="mx-auto flex min-h-svh max-w-2xl flex-col gap-6 px-6 py-16">
      <Link
        href="/dashboard"
        className="text-sm text-muted-foreground hover:underline"
      >
        ← Back to dashboard
      </Link>

      {notFound ? (
        <p className="text-muted-foreground">
          That dungeon doesn&apos;t exist (or isn&apos;t yours).
        </p>
      ) : loadError ? (
        <p className="text-sm text-destructive">{loadError}</p>
      ) : !dungeon ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : editing ? (
        <form
          onSubmit={onSave}
          className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6"
        >
          <div className="flex flex-col gap-1.5">
            <label htmlFor="dungeon-name" className="text-sm font-medium">
              Dungeon name
            </label>
            <input
              id="dungeon-name"
              type="text"
              autoFocus
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={inputClass}
            />
          </div>

          {saveError ? (
            <p className="text-sm text-destructive">{saveError}</p>
          ) : null}

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={cancelEditing}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : "Save"}
            </Button>
          </div>
        </form>
      ) : (
        <div className="flex items-center justify-between rounded-xl border border-border bg-card p-6">
          <h1 className="font-heading text-2xl font-semibold">
            {dungeon.name}
          </h1>
          <Button variant="outline" onClick={startEditing}>
            Edit
          </Button>
        </div>
      )}
    </div>
  )
}
