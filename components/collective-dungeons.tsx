"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import type { User } from "firebase/auth"

import { PersonName } from "@/components/person"
import { selectClass } from "@/components/form-fields"
import { ProfileLink } from "@/components/profile-link"
import { Button } from "@/components/ui/button"
import { useCollectiveDungeons } from "@/hooks/use-collectives"
import { useDungeonRefs } from "@/hooks/use-library"
import {
  shareDungeonWithCollective,
  unshareDungeon,
  type Collective,
} from "@/lib/collectives"
import { SYSTEMS } from "@/lib/systems"
import { worldLabel } from "@/lib/worlds"

/**
 * The dungeons a collective plays, each with its party (who plays which
 * character). Members who DM add their own dungeons; the DM or the owner
 * removes one. Each DM's summaries refresh whenever they open the page.
 */
export function CollectiveDungeons({
  user,
  me,
  collective,
}: {
  user: User
  me: { uid: string; name: string }
  collective: Collective
}) {
  const dungeons = useCollectiveDungeons(collective.id)
  const isMember = collective.members.includes(user.uid)
  const isOwner = collective.owner === user.uid
  const [error, setError] = useState<string | null>(null)

  // Refresh the summaries of the dungeons this user runs, once per visit,
  // so the party lists stay current.
  const refreshed = useRef(false)
  useEffect(() => {
    if (!dungeons || refreshed.current || !isMember) return
    refreshed.current = true
    for (const d of dungeons.dungeons) {
      if (d.master === user.uid)
        shareDungeonWithCollective(collective.id, d.id, me).catch(() => {})
    }
  }, [dungeons, isMember, user.uid, collective.id, me])

  return (
    <section className="sec-section sec-top accent-ember flex flex-col gap-4 rounded-xl border border-border bg-card p-6 text-card-foreground">
      <div>
        <h2 className="font-heading text-lg font-semibold">Dungeons</h2>
        <p className="text-sm text-muted-foreground">
          What this collective is playing, and who&apos;s at each table.
        </p>
      </div>

      {isMember ? (
        <AddDungeon
          user={user}
          me={me}
          collective={collective}
          linked={dungeons?.dungeons.map((d) => d.id) ?? []}
          onError={setError}
        />
      ) : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      {dungeons?.error ? (
        <p className="text-sm text-destructive">{dungeons.error}</p>
      ) : !dungeons ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : dungeons.dungeons.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No dungeons yet.
          {isMember ? " If you DM one, add it above." : ""}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {dungeons.dungeons.map((d) => {
            const system = SYSTEMS.find((s) => s.id === d.system)
            return (
              <li
                key={d.id}
                className="flex flex-col gap-3 rounded-lg border border-border p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      href={`/dungeons/${d.id}`}
                      className="font-medium break-words hover:underline"
                    >
                      {d.name}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {[worldLabel(d.world), system?.label]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  {d.master === user.uid || isOwner ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        if (
                          window.confirm(
                            `Take ${d.name} off ${collective.name}'s page?`
                          )
                        )
                          unshareDungeon(collective.id, d.id).catch((err) =>
                            setError(
                              err instanceof Error
                                ? err.message
                                : "Couldn't remove."
                            )
                          )
                      }}
                    >
                      Remove
                    </Button>
                  ) : null}
                </div>
                <div className="flex flex-col gap-1.5 text-sm">
                  <p>
                    <span className="text-muted-foreground">DM: </span>
                    <ProfileLink uid={d.master} className="inline-flex">
                      <PersonName uid={d.master} fallback={d.masterName} />
                    </ProfileLink>
                  </p>
                  <div>
                    <p className="text-muted-foreground">Party</p>
                    {d.party.length === 0 && d.waiting === 0 ? (
                      <p className="text-muted-foreground">No players yet.</p>
                    ) : (
                      <ul className="mt-1 flex flex-col gap-1">
                        {d.party.map((p) => (
                          <li key={p.uid}>
                            <ProfileLink uid={p.uid} className="inline-flex">
                              <PersonName uid={p.uid} fallback={p.playerName} />
                            </ProfileLink>
                            {p.character ? (
                              <span className="text-muted-foreground">
                                {" "}
                                as {p.character}
                              </span>
                            ) : null}
                          </li>
                        ))}
                        {d.waiting > 0 ? (
                          <li className="text-muted-foreground">
                            +{d.waiting}{" "}
                            {d.waiting === 1 ? "player" : "players"} without a
                            character yet
                          </li>
                        ) : null}
                      </ul>
                    )}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

/** Members who DM pick one of their dungeons to show on the page. */
function AddDungeon({
  user,
  me,
  collective,
  linked,
  onError,
}: {
  user: User
  me: { uid: string; name: string }
  collective: Collective
  linked: string[]
  onError: (error: string | null) => void
}) {
  const mine = useDungeonRefs(user.uid, "master")
  const [pick, setPick] = useState("")
  const [adding, setAdding] = useState(false)
  const options = mine?.items.filter((d) => !linked.includes(d.id)) ?? []
  if (!mine || options.length === 0) return null

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-dashed border-border p-3 sm:flex-row sm:items-center">
      <label htmlFor="add-dungeon" className="text-sm font-medium sm:shrink-0">
        Add a dungeon you run
      </label>
      <select
        id="add-dungeon"
        value={pick}
        onChange={(event) => setPick(event.target.value)}
        className={selectClass}
      >
        <option value="">Choose…</option>
        {options.map((d) => (
          <option key={d.id} value={d.id}>
            {d.name}
          </option>
        ))}
      </select>
      <Button
        disabled={!pick || adding}
        onClick={() => {
          setAdding(true)
          onError(null)
          shareDungeonWithCollective(collective.id, pick, me)
            .then(() => setPick(""))
            .catch((err) =>
              onError(err instanceof Error ? err.message : "Couldn't add.")
            )
            .finally(() => setAdding(false))
        }}
      >
        {adding ? "Adding…" : "Add"}
      </Button>
    </div>
  )
}
