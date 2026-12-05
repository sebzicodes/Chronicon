"use client"

import { useState } from "react"

import { selectClass } from "@/components/form-fields"
import { MapCard } from "@/components/map-card"
import { Button } from "@/components/ui/button"
import { useLibraryMaps, usePublicMaps } from "@/hooks/use-maps"
import { DUNGEON_TYPES, type DungeonTypeId } from "@/lib/dungeon-options"
import { catalogMapsFor } from "@/lib/map-catalog"
import type { MapFields } from "@/lib/maps"
import { cn } from "@/lib/utils"
import { worldLabel } from "@/lib/worlds"

export type MapSource = "library" | "builtin" | "public"

type Choice = { id: string; map: MapFields; sourceId: string; note?: string }

/**
 * Lists maps to copy from one source (the user's library, the built-in
 * templates, or other people's public maps), with an Add button each.
 * Opens on `world`; a World choice switches to any other world type's maps.
 * `onPick` does the copy.
 */
export function MapPicker({
  uid,
  world: initialWorld,
  worldNote,
  sources,
  onPick,
  onClose,
}: {
  uid: string
  world: DungeonTypeId
  /** Shown after the starting world in the World choice, e.g. "this dungeon". */
  worldNote?: string
  /** Tabs to offer, first one open. */
  sources: MapSource[]
  onPick: (map: MapFields, sourceId: string) => Promise<unknown>
  onClose: () => void
}) {
  const [source, setSource] = useState<MapSource>(sources[0])
  const [world, setWorld] = useState<DungeonTypeId>(initialWorld)
  const [added, setAdded] = useState<
    Record<string, "adding" | "added" | "failed">
  >({})
  const library = useLibraryMaps(uid)
  const publicMaps = usePublicMaps(world, uid, sources.includes("public"))

  const TAB_LABELS: Record<MapSource, string> = {
    library: "Your library",
    builtin: "Templates",
    public: "Public",
  }

  let choices: Choice[] | null = null
  let error: string | null = null
  if (source === "builtin") {
    choices = catalogMapsFor(world).map((map) => ({
      id: map.id,
      map,
      sourceId: `catalog:${map.id}`,
      note: map.group,
    }))
  } else if (source === "library") {
    error = library?.error ?? null
    choices =
      library?.maps
        .filter((map) => map.world === world)
        .map((map) => ({ id: map.id, map, sourceId: `library-${map.id}` })) ??
      null
  } else {
    error = publicMaps?.error ?? null
    choices =
      publicMaps?.maps.map((map) => ({
        id: map.id,
        map,
        sourceId: `public-${map.id}`,
      })) ?? null
  }

  async function add(choice: Choice) {
    setAdded((prev) => ({ ...prev, [choice.id]: "adding" }))
    try {
      await onPick(choice.map, choice.sourceId)
      setAdded((prev) => ({ ...prev, [choice.id]: "added" }))
    } catch {
      setAdded((prev) => ({ ...prev, [choice.id]: "failed" }))
    }
  }

  const empty: Record<MapSource, string> = {
    library: `No ${worldLabel(world).toLowerCase()} maps in your library yet. Add some from Templates, or from Libraries → Maps.`,
    builtin: "No built-in maps for this world yet.",
    public: `No one has shared a public ${worldLabel(world).toLowerCase()} map yet.`,
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-dashed border-border p-3">
      <div className="flex items-center justify-between gap-2">
        {sources.length > 1 ? (
          <div className="flex gap-1 rounded-lg bg-muted p-1" role="tablist">
            {sources.map((s) => (
              <button
                key={s}
                type="button"
                role="tab"
                aria-selected={s === source}
                onClick={() => setSource(s)}
                className={cn(
                  "rounded-md px-3 py-1 text-sm",
                  s === source
                    ? "bg-background font-medium shadow-sm"
                    : "text-muted-foreground"
                )}
              >
                {TAB_LABELS[s]}
              </button>
            ))}
          </div>
        ) : (
          <p className="text-sm font-semibold">{TAB_LABELS[source]} maps</p>
        )}
        <Button type="button" size="sm" variant="ghost" onClick={onClose}>
          Done
        </Button>
      </div>
      <div className="flex items-center gap-2">
        <label htmlFor="map-picker-world" className="text-sm font-medium">
          World
        </label>
        <select
          id="map-picker-world"
          value={world}
          onChange={(event) => setWorld(event.target.value as DungeonTypeId)}
          className={cn(selectClass, "w-auto min-w-0 flex-1")}
        >
          {DUNGEON_TYPES.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
              {t.id === initialWorld && worldNote ? ` (${worldNote})` : ""}
            </option>
          ))}
        </select>
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {choices === null ? (
        <p className="text-sm text-muted-foreground">Loading maps…</p>
      ) : choices.length === 0 ? (
        <p className="text-sm text-muted-foreground">{empty[source]}</p>
      ) : (
        <div className="flex flex-col gap-2">
          {choices.map((choice) => {
            const state = added[choice.id]
            return (
              <MapCard
                key={choice.id}
                map={choice.map}
                tags={
                  choice.note ? (
                    <span className="rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">
                      {choice.note}
                    </span>
                  ) : null
                }
                actions={
                  <Button
                    type="button"
                    size="sm"
                    disabled={state === "adding"}
                    onClick={() => add(choice)}
                  >
                    {state === "adding"
                      ? "Adding…"
                      : state === "added"
                        ? "Added · add again"
                        : state === "failed"
                          ? "Try again"
                          : "Add"}
                  </Button>
                }
              />
            )
          })}
        </div>
      )}
    </div>
  )
}
