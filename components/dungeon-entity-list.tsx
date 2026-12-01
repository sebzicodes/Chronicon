"use client"

import { useEffect, useState, type FormEvent } from "react"
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  type Timestamp,
} from "firebase/firestore"

import { Button } from "@/components/ui/button"
import { db } from "@/lib/firebase"

const inputClass =
  "h-9 w-full rounded-md border border-border bg-background px-3 text-base outline-none md:text-sm focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

const textareaClass =
  "min-h-20 w-full rounded-md border border-border bg-background px-3 py-2 text-base outline-none md:text-sm focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

type Entity = {
  id: string
  name: string
  description: string
  createdAt: Timestamp | null
}

/**
 * A simple name + description list backed by a subcollection of a dungeon
 * (`dungeons/{id}/npcs`, `dungeons/{id}/creatures`). Master-only — see
 * firestore.rules.
 */
export function DungeonEntityList({
  dungeonId,
  subcollection,
  title,
  singular,
  emptyText,
}: {
  dungeonId: string
  subcollection: "npcs" | "creatures"
  title: string
  singular: string
  emptyText: string
}) {
  const [entities, setEntities] = useState<Entity[] | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [adding, setAdding] = useState(false)
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  useEffect(() => {
    const ref = collection(db, "dungeons", dungeonId, subcollection)
    return onSnapshot(
      ref,
      (snapshot) => {
        const next = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Entity, "id">),
        }))
        // Oldest first; pending server timestamps (null) sort last.
        next.sort(
          (a, b) =>
            (a.createdAt?.toMillis() ?? Infinity) -
            (b.createdAt?.toMillis() ?? Infinity)
        )
        setEntities(next)
      },
      (err) => setLoadError(err.message)
    )
  }, [dungeonId, subcollection])

  function resetForm() {
    setAdding(false)
    setName("")
    setDescription("")
    setSaveError(null)
  }

  async function onAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      setSaveError(`Give the ${singular.toLowerCase()} a name.`)
      return
    }

    setSaving(true)
    setSaveError(null)
    try {
      await addDoc(collection(db, "dungeons", dungeonId, subcollection), {
        name: trimmed,
        description: description.trim(),
        createdAt: serverTimestamp(),
      })
      resetForm()
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Something went wrong.")
    } finally {
      setSaving(false)
    }
  }

  async function onRemove(entity: Entity) {
    if (!window.confirm(`Remove ${entity.name}?`)) return
    try {
      await deleteDoc(doc(db, "dungeons", dungeonId, subcollection, entity.id))
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Something went wrong.")
    }
  }

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-heading text-lg font-semibold">{title}</h2>
        {!adding ? (
          <Button variant="outline" size="sm" onClick={() => setAdding(true)}>
            Add {singular.toLowerCase()}
          </Button>
        ) : null}
      </div>

      {adding ? (
        <form onSubmit={onAdd} className="flex flex-col gap-3">
          <input
            aria-label={`${singular} name`}
            placeholder="Name"
            autoFocus
            maxLength={100}
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={inputClass}
          />
          <textarea
            aria-label={`${singular} description`}
            placeholder="Description, notes, stats…"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className={textareaClass}
          />
          {saveError ? (
            <p className="text-sm text-destructive">{saveError}</p>
          ) : null}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={resetForm}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Adding…" : "Add"}
            </Button>
          </div>
        </form>
      ) : null}

      {loadError ? (
        <p className="text-sm text-destructive">{loadError}</p>
      ) : entities === null ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : entities.length === 0 ? (
        <p className="text-sm text-muted-foreground">{emptyText}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {entities.map((entity) => (
            <li
              key={entity.id}
              className="flex items-start justify-between gap-4 py-3"
            >
              <div className="min-w-0">
                <p className="font-medium">{entity.name}</p>
                {entity.description ? (
                  <p className="mt-0.5 text-sm whitespace-pre-wrap text-muted-foreground">
                    {entity.description}
                  </p>
                ) : null}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onRemove(entity)}
              >
                Remove
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
