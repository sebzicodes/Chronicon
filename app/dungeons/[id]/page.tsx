"use client"

import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useEffect, useState, type FormEvent } from "react"
import { doc, onSnapshot, updateDoc } from "firebase/firestore"

import { Button } from "@/components/ui/button"
import { DungeonEntityList } from "@/components/dungeon-entity-list"
import { DungeonItemsPanel } from "@/components/dungeon-items-panel"
import { useAuth } from "@/hooks/use-auth"
import { db } from "@/lib/firebase"
import {
  dungeonTypeById,
  gameplayById,
  powerSystemLabel,
} from "@/lib/dungeon-options"

const inputClass =
  "h-9 w-full rounded-md border border-border bg-background px-3 text-base outline-none md:text-sm focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

const textareaClass =
  "min-h-28 w-full rounded-md border border-border bg-background px-3 py-2 text-base outline-none md:text-sm focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

// Older dungeons (created before the wizard) only have name/master, so every
// other field is optional here.
type DungeonDoc = {
  name: string
  master: string
  type?: string
  gameplay?: string
  worldStory?: string
  equipment?: string
  powerSystem?: string
  players?: string[]
}

type EditableField = "worldStory" | "equipment" | "powerSystem"

type Draft = { name: string } & Record<EditableField, string>

export default function DungeonDashboardPage() {
  const { id } = useParams<{ id: string }>()
  const { user, loading } = useAuth()
  const router = useRouter()

  const [dungeon, setDungeon] = useState<DungeonDoc | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [draft, setDraft] = useState<Draft | null>(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login")
    }
  }, [loading, user, router])

  useEffect(() => {
    if (!user || !id) return

    return onSnapshot(
      doc(db, "dungeons", id),
      (snapshot) => {
        if (!snapshot.exists()) {
          setNotFound(true)
          return
        }
        setDungeon(snapshot.data() as DungeonDoc)
      },
      (err) => {
        // Most likely cause: the signed-in user is neither this dungeon's
        // master nor one of its players, so firestore.rules denies the read.
        setLoadError(err.message)
      }
    )
  }, [user, id])

  if (loading || !user) {
    return (
      <div className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">
        Loading…
      </div>
    )
  }

  const isMaster = dungeon?.master === user.uid
  const typeLabel = dungeonTypeById(dungeon?.type)?.label
  const gameplayLabel = gameplayById(dungeon?.gameplay)?.label
  const powerLabel = powerSystemLabel(dungeon?.type)
  const playerCount = dungeon?.players?.length ?? 0

  function startEditing() {
    if (!dungeon) return
    setSaveError(null)
    setDraft({
      name: dungeon.name,
      worldStory: dungeon.worldStory ?? "",
      equipment: dungeon.equipment ?? "",
      powerSystem: dungeon.powerSystem ?? "",
    })
  }

  async function onSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!draft) return

    const name = draft.name.trim()
    if (!name) {
      setSaveError("Give your dungeon a name.")
      return
    }

    setSaveError(null)
    setSaving(true)
    try {
      await updateDoc(doc(db, "dungeons", id), {
        name,
        worldStory: draft.worldStory.trim(),
        equipment: draft.equipment.trim(),
        powerSystem: draft.powerSystem.trim(),
      })
      setDraft(null)
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Something went wrong.")
    } finally {
      setSaving(false)
    }
  }

  async function copyInviteLink() {
    const link = `${window.location.origin}/dungeons/${id}/join`
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt("Copy this invite link:", link)
    }
  }

  const sections: { field: EditableField; title: string }[] = [
    { field: "worldStory", title: "World story" },
    { field: "equipment", title: "Equipment" },
    { field: "powerSystem", title: powerLabel },
  ]

  return (
    <div className="mx-auto flex min-h-svh max-w-4xl flex-col gap-6 px-6 py-16">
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
      ) : draft ? (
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
              maxLength={100}
              value={draft.name}
              onChange={(event) =>
                setDraft({ ...draft, name: event.target.value })
              }
              className={inputClass}
            />
          </div>

          {sections.map(({ field, title }) => (
            <div key={field} className="flex flex-col gap-1.5">
              <label
                htmlFor={`dungeon-${field}`}
                className="text-sm font-medium"
              >
                {title}
              </label>
              <textarea
                id={`dungeon-${field}`}
                value={draft[field]}
                onChange={(event) =>
                  setDraft({ ...draft, [field]: event.target.value })
                }
                className={textareaClass}
              />
            </div>
          ))}

          {saveError ? (
            <p className="text-sm text-destructive">{saveError}</p>
          ) : null}

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDraft(null)}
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
        <>
          <header className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-border bg-card p-6">
            <div>
              <h1 className="font-heading text-2xl font-semibold">
                {dungeon.name}
              </h1>
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                {typeLabel ? <Tag>{typeLabel}</Tag> : null}
                {gameplayLabel ? <Tag>{gameplayLabel}</Tag> : null}
                {!isMaster ? <Tag>You&apos;re a player</Tag> : null}
              </div>
            </div>
            {isMaster ? (
              <Button variant="outline" onClick={startEditing}>
                Edit details
              </Button>
            ) : null}
          </header>

          <div className="grid gap-6 md:grid-cols-2">
            {sections.map(({ field, title }) => (
              <section
                key={field}
                className="flex flex-col gap-2 rounded-xl border border-border bg-card p-6"
              >
                <h2 className="font-heading text-lg font-semibold">{title}</h2>
                {dungeon[field] ? (
                  <p className="text-sm whitespace-pre-wrap">
                    {dungeon[field]}
                  </p>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Nothing here yet.
                  </p>
                )}
              </section>
            ))}
          </div>

          {isMaster ? (
            <>
              <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-6">
                <div>
                  <h2 className="font-heading text-lg font-semibold">
                    Players
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {playerCount === 0
                      ? "No one has joined yet. Share the invite link with your party."
                      : `${playerCount} player${playerCount === 1 ? "" : "s"} joined.`}
                  </p>
                </div>
                <Button onClick={copyInviteLink}>
                  {copied ? "Link copied!" : "Copy invite link"}
                </Button>
              </section>

              <DungeonItemsPanel dungeonId={id} />

              <div className="grid gap-6 md:grid-cols-2">
                <DungeonEntityList
                  dungeonId={id}
                  subcollection="npcs"
                  title="NPCs"
                  singular="NPC"
                  emptyText="No NPCs yet. Who lives in this world?"
                />
                <DungeonEntityList
                  dungeonId={id}
                  subcollection="creatures"
                  title="Creatures"
                  singular="Creature"
                  emptyText="No creatures yet. What lurks in the dark?"
                />
              </div>
            </>
          ) : null}
        </>
      )}
    </div>
  )
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-border px-2 py-0.5 text-muted-foreground">
      {children}
    </span>
  )
}
