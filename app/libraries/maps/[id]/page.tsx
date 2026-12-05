"use client"

import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import type { User } from "firebase/auth"
import { doc, onSnapshot } from "firebase/firestore"

import { AppPage } from "@/components/app-page"
import { MapLegend, ScaleTag } from "@/components/map-card"
import { MapView } from "@/components/map-view"
import { Button } from "@/components/ui/button"
import { VisibilityControl } from "@/components/visibility"
import { ReportButton } from "@/components/report-button"
import { useDungeonRefs } from "@/hooks/use-library"
import { db } from "@/lib/firebase"
import {
  addMapToDungeon,
  addMapToLibrary,
  deleteLibraryMap,
  setLibraryMapVisibility,
} from "@/lib/map-actions"
import { toGameMap, type LibraryMap } from "@/lib/maps"
import { byWorldFit, worldLabel } from "@/lib/worlds"

/**
 * One library map, full size: legend, description, privacy + Copy link,
 * delete, and Add to a dungeon you run (same world type). Others who open a
 * shared link see it read-only and can save a copy to their library.
 */
export default function LibraryMapPage() {
  return (
    <AppPage back={{ href: "/libraries/maps", label: "Maps" }}>
      {(user) => <MapPage user={user} />}
    </AppPage>
  )
}

function MapPage({ user }: { user: User }) {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [state, setState] = useState<{
    id: string
    map: LibraryMap | null
    error: string | null
  } | null>(null)

  useEffect(() => {
    return onSnapshot(
      doc(db, "maps", id),
      (snapshot) =>
        setState({
          id,
          error: null,
          map: snapshot.exists()
            ? toGameMap(snapshot.id, snapshot.data())
            : null,
        }),
      (err) => setState({ id, map: null, error: err.message })
    )
  }, [id])

  const current = state?.id === id ? state : null
  if (!current) return <p className="text-sm text-muted-foreground">Loading…</p>
  if (!current.map)
    return (
      <p className="text-sm text-muted-foreground">
        {current.error
          ? "This map is private or doesn't exist."
          : "This map was deleted."}
      </p>
    )

  const map = current.map
  const isOwner = map.owner === user.uid

  return (
    <>
      <section className="flex flex-col gap-2">
        <h1 className="font-heading text-3xl font-semibold tracking-tight break-words">
          {map.name}
        </h1>
        <div className="flex flex-wrap gap-1.5">
          <ScaleTag scale={map.scale} />
          <span className="rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">
            {worldLabel(map.world)}
          </span>
        </div>
      </section>

      <div className="sec-section overflow-hidden rounded-xl border border-border">
        <MapView map={map} />
      </div>

      {map.description ? (
        <p className="text-sm whitespace-pre-wrap text-muted-foreground">
          {map.description}
        </p>
      ) : null}
      <MapLegend map={map} />

      {isOwner ? (
        <>
          <section className="sec-section sec-top accent-sky rounded-xl border border-border bg-card p-5">
            <VisibilityControl
              value={map.visibility}
              onChange={(next) => setLibraryMapVisibility(map.id, next)}
              shareUrl={`/libraries/maps/${map.id}`}
              docPath={`maps/${map.id}`}
              withRating
              extraNote="Public maps can be imported into anyone's dungeon of the same world type."
            />
          </section>
          <AddToDungeon user={user} map={map} />
          <Button
            variant="outline"
            className="self-start text-destructive"
            onClick={async () => {
              if (!window.confirm(`Delete the map "${map.name}"?`)) return
              await deleteLibraryMap(map.id)
              router.replace("/libraries/maps")
            }}
          >
            Delete map
          </Button>
        </>
      ) : (
        <div className="flex flex-col gap-2">
          <SaveCopy user={user} map={map} />
          <ReportButton kind="content" path={`maps/${map.id}`} />
        </div>
      )}
    </>
  )
}

function AddToDungeon({ user, map }: { user: User; map: LibraryMap }) {
  const dungeons = useDungeonRefs(user.uid, "master")
  const [added, setAdded] = useState<Record<string, string>>({})
  // Any dungeon you run: same world first, others labeled with their world.
  const matching = dungeons ? byWorldFit(dungeons.items, map.world) : undefined

  return (
    <section className="sec-section sec-top flex flex-col gap-3 rounded-xl border border-border bg-card p-5">
      <div>
        <h2 className="text-sm font-semibold">Add to a dungeon</h2>
        <p className="text-sm text-muted-foreground">
          Any dungeon you run, whatever its world type. Each gets its own copy.
        </p>
      </div>
      {!matching ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : matching.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          You don&apos;t run any dungeons yet.
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {matching.map(({ item: d, label }) => (
            <li
              key={d.id}
              className="flex items-center justify-between gap-3 py-2"
            >
              <span className="truncate text-sm font-medium">{label}</span>
              <Button
                size="sm"
                variant="outline"
                disabled={added[d.id] === "Adding…"}
                onClick={() => {
                  setAdded((a) => ({ ...a, [d.id]: "Adding…" }))
                  addMapToDungeon(d.id, map, `library-${map.id}`)
                    .then(() => setAdded((a) => ({ ...a, [d.id]: "Added" })))
                    .catch(() =>
                      setAdded((a) => ({ ...a, [d.id]: "Try again" }))
                    )
                }}
              >
                {added[d.id] ?? "Add"}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function SaveCopy({ user, map }: { user: User; map: LibraryMap }) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  return (
    <Button
      className="self-start"
      disabled={saving}
      onClick={async () => {
        setSaving(true)
        const newId = await addMapToLibrary(
          user.uid,
          map,
          `public-${map.id}`,
          map.rating
        )
        router.push(`/libraries/maps/${newId}`)
      }}
    >
      {saving ? "Saving…" : "Save a copy to my library"}
    </Button>
  )
}
