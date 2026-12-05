"use client"

import { useState } from "react"
import type { User } from "firebase/auth"

import { MapCard } from "@/components/map-card"
import { MapPicker, type MapSource } from "@/components/map-picker"
import { Button } from "@/components/ui/button"
import { NewRevealTag, RevealButton, RevealTag } from "@/components/reveal"
import { VisibilityPicker, VisibilityTag } from "@/components/visibility"
import { useDungeonMaps } from "@/hooks/use-maps"
import type { DungeonTypeId } from "@/lib/dungeon-options"
import {
  addMapToDungeon,
  deleteDungeonMap,
  setDungeonMapVisibility,
} from "@/lib/map-actions"

/**
 * The lobby's Maps section (DM): the dungeon's maps, biggest first, each
 * with View, Delete and who can see it; Import from library (your maps and
 * the built-in templates) and Import from public (other people's public
 * maps) add copies.
 */
export function DungeonMapsPanel({
  user,
  dungeonId,
  world,
}: {
  user: User
  dungeonId: string
  world: DungeonTypeId
}) {
  const maps = useDungeonMaps(dungeonId, "master")
  const [picking, setPicking] = useState<MapSource[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function remove(id: string, name: string) {
    if (!window.confirm(`Delete the map "${name}" from this dungeon?`)) return
    setError(null)
    try {
      await deleteDungeonMap(dungeonId, id)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't delete.")
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant={picking?.[0] === "library" ? "default" : "outline"}
          onClick={() =>
            setPicking(
              picking?.[0] === "library" ? null : ["library", "builtin"]
            )
          }
        >
          Import from library
        </Button>
        <Button
          size="sm"
          variant={picking?.[0] === "public" ? "default" : "outline"}
          onClick={() =>
            setPicking(picking?.[0] === "public" ? null : ["public"])
          }
        >
          Import from public
        </Button>
      </div>

      {picking ? (
        <MapPicker
          key={picking.join()}
          uid={user.uid}
          world={world}
          worldNote="this dungeon"
          sources={picking}
          onPick={(map, sourceId) => addMapToDungeon(dungeonId, map, sourceId)}
          onClose={() => setPicking(null)}
        />
      ) : null}

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {maps?.error ? (
        <p className="text-sm text-destructive">{maps.error}</p>
      ) : null}

      {!maps ? (
        <p className="text-sm text-muted-foreground">Loading maps…</p>
      ) : maps.maps.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No maps yet. Import one from your library, the templates, or
          someone&apos;s public maps.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {maps.maps.map((map) => (
            <MapCard
              key={map.id}
              map={map}
              tags={
                <>
                  <RevealTag revealed={map.revealed} />
                  <VisibilityTag value={map.visibility} />
                </>
              }
              actions={
                <>
                  <RevealButton
                    dungeonId={dungeonId}
                    sub="maps"
                    id={map.id}
                    revealed={map.revealed}
                  />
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
            >
              <div className="flex flex-col gap-2 border-t border-border pt-3">
                <p className="text-sm font-medium">Who can see this map</p>
                <VisibilityPicker
                  value={map.visibility}
                  onChange={(next) =>
                    setDungeonMapVisibility(dungeonId, map.id, next).catch(
                      (err) =>
                        setError(
                          err instanceof Error ? err.message : "Couldn't save."
                        )
                    )
                  }
                  extraNote="Privacy is about sharing outside your table. To show it to your players, use Reveal."
                />
              </div>
            </MapCard>
          ))}
        </div>
      )}
    </div>
  )
}

/** Players' view: the maps the DM has revealed to them. */
export function DungeonSharedMaps({
  dungeonId,
  mode,
}: {
  dungeonId: string
  mode: "revealed" | "shared"
}) {
  const maps = useDungeonMaps(dungeonId, mode)
  if (!maps) return <p className="text-sm text-muted-foreground">Loading…</p>
  if (maps.maps.length === 0)
    return (
      <p className="text-sm text-muted-foreground">
        No maps yet. Your DM will share them as you explore.
      </p>
    )
  return (
    <div className="flex flex-col gap-2">
      {maps.maps.map((map) => (
        <MapCard
          key={map.id}
          map={map}
          tags={<NewRevealTag revealedAt={map.revealedAt} />}
        />
      ))}
    </div>
  )
}
