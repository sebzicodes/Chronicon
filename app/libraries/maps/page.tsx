"use client"

import Link from "next/link"
import { useState } from "react"
import type { User } from "firebase/auth"

import { BROWSE_ICONS } from "@/components/browse-icons"
import { AppPage, PageTitle } from "@/components/app-page"
import { MapCard } from "@/components/map-card"
import { MapPicker } from "@/components/map-picker"
import { PlayerMadeSection } from "@/components/public-listing"
import { Button, buttonVariants } from "@/components/ui/button"
import { VisibilityTag } from "@/components/visibility"
import { useLibraryMaps } from "@/hooks/use-maps"
import { DUNGEON_TYPES, type DungeonTypeId } from "@/lib/dungeon-options"
import { addMapToLibrary, deleteLibraryMap } from "@/lib/map-actions"
import { publicCategory } from "@/lib/public-listings"
import { cn } from "@/lib/utils"

/**
 * Maps library: your maps (View, Open, Delete), filterable by world type,
 * and "Add from templates" to copy built-in maps in. Maps go into dungeons
 * from a dungeon's lobby (Import from library) or from a map's own page.
 */
export default function MapsLibraryPage() {
  return (
    <AppPage back={{ href: "/libraries", label: "Libraries" }} accent="sky">
      {(user) => <MapsLibrary user={user} />}
    </AppPage>
  )
}

function MapsLibrary({ user }: { user: User }) {
  const maps = useLibraryMaps(user.uid)
  const [world, setWorld] = useState<DungeonTypeId | null>(null)
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const shown = maps?.maps.filter((m) => !world || m.world === world) ?? []

  async function remove(id: string, name: string) {
    if (!window.confirm(`Delete the map "${name}"?`)) return
    setError(null)
    try {
      await deleteLibraryMap(id)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't delete.")
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageTitle
          icon={BROWSE_ICONS.maps}
          title="Maps"
          description="Cities, regions, worlds, star systems and galaxies. Import them into any dungeon of the same world type."
        />
        <Button onClick={() => setAdding((a) => !a)}>
          {adding ? "Done adding" : "Add from templates"}
        </Button>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="World">
        {[null, ...DUNGEON_TYPES.map((t) => t.id)].map((id) => (
          <button
            key={id ?? "all"}
            type="button"
            onClick={() => setWorld(id)}
            className={cn(
              "rounded-full border px-3 py-1 text-sm",
              id === world
                ? "border-primary bg-primary/10"
                : "border-border hover:bg-muted"
            )}
          >
            {id ? DUNGEON_TYPES.find((t) => t.id === id)!.label : "All"}
          </button>
        ))}
      </div>

      {adding ? (
        <MapPicker
          key={world ?? "medieval"}
          uid={user.uid}
          world={world ?? "medieval"}
          sources={["builtin"]}
          onPick={(map, sourceId) => addMapToLibrary(user.uid, map, sourceId)}
          onClose={() => setAdding(false)}
        />
      ) : null}
      {adding && !world ? (
        <p className="-mt-4 text-xs text-muted-foreground">
          Showing medieval templates. Pick a world above to see its maps.
        </p>
      ) : null}

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {maps?.error ? (
        <p className="text-sm text-destructive">{maps.error}</p>
      ) : null}

      {!maps ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : shown.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">
          {maps.maps.length === 0
            ? "No maps yet. Add some from the templates to get started."
            : "No maps for this world yet."}
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {shown.map((map) => (
            <MapCard
              key={map.id}
              map={map}
              tags={<VisibilityTag value={map.visibility} />}
              actions={
                <>
                  <Link
                    href={`/libraries/maps/${map.id}`}
                    className={buttonVariants({
                      size: "sm",
                      variant: "outline",
                    })}
                  >
                    Open
                  </Link>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-destructive"
                    onClick={() => remove(map.id, map.name)}
                  >
                    Delete
                  </Button>
                </>
              }
            />
          ))}
        </div>
      )}

      <PlayerMadeSection user={user} category={publicCategory("maps")!} />
    </>
  )
}
