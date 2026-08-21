"use client"

import { useEffect, useState, type FormEvent } from "react"
import { addDoc, collection, serverTimestamp } from "firebase/firestore"

import { Button } from "@/components/ui/button"
import { auth, db } from "@/lib/firebase"

const inputClass =
  "h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

export function CreateDungeonDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const [name, setName] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // Close on Escape while open. Declared before the early return below so
  // hook order stays consistent across renders regardless of `open`.
  useEffect(() => {
    if (!open) return

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onOpenChange(false)
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open, onOpenChange])

  if (!open) {
    return null
  }

  function close() {
    setName("")
    setError(null)
    setSubmitting(false)
    onOpenChange(false)
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const user = auth.currentUser

    if (!user) {
      setError("You need to be signed in to create a dungeon.")
      return
    }

    const trimmedName = name.trim()
    if (!trimmedName) {
      setError("Give your dungeon a name.")
      return
    }

    setError(null)
    setSubmitting(true)

    try {
      // `master` is set from the signed-in user's own uid — Firestore rules
      // (see firestore.rules) reject any create where this doesn't match
      // request.auth.uid, so this can't be spoofed to another user's id.
      await addDoc(collection(db, "dungeons"), {
        name: trimmedName,
        master: user.uid,
        createdAt: serverTimestamp(),
      })
      close()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-6"
      role="presentation"
      onClick={close}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-dungeon-title"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-sm rounded-xl border border-border bg-card p-6 text-card-foreground"
      >
        <h2
          id="create-dungeon-title"
          className="font-heading text-lg font-semibold"
        >
          Create a dungeon
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Give it a name for now — you can add the rest later.
        </p>

        <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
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

          {error ? <p className="text-sm text-destructive">{error}</p> : null}

          <div className="mt-2 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Creating…" : "Get started"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
