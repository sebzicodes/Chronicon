"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { collection, getDocs, limit, orderBy, query } from "firebase/firestore"

import { PersonAvatar, PersonName } from "@/components/person"
import { Field, selectClass } from "@/components/form-fields"
import { Button } from "@/components/ui/button"
import { ProfileLink } from "@/components/profile-link"
import { ProfileMeta } from "@/components/user-search"
import { db } from "@/lib/firebase"
import {
  EXPERIENCE_LEVELS,
  readDirectoryEntry,
  type DirectoryEntry,
  type Experience,
} from "@/lib/profile"

// Enough for now; add paging once the directory outgrows it.
const MAX_PLAYERS = 200

/** City key for grouping: "austin, tx " and "Austin, TX" are the same. */
function cityKey(city: string) {
  return city.trim().toLowerCase()
}

/**
 * Every public profile (`directory`), without searching, filterable by city
 * and D&D experience. Only shown to players whose own profile is public:
 * browsing goes both ways. `action` renders a button per player.
 */
export function PlayerDirectory({
  uid,
  action,
}: {
  uid: string
  action?: (entry: DirectoryEntry) => React.ReactNode
}) {
  const [players, setPlayers] = useState<DirectoryEntry[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [city, setCity] = useState("")
  const [experience, setExperience] = useState<Experience | "">("")

  useEffect(() => {
    getDocs(
      query(
        collection(db, "directory"),
        orderBy("nameLower"),
        limit(MAX_PLAYERS + 1)
      )
    )
      .then((snapshot) =>
        setPlayers(
          snapshot.docs
            .filter((d) => d.id !== uid)
            // People who blocked you (firestore.rules stop you opening them).
            .filter((d) => !(d.data().hiddenFrom ?? []).includes(uid))
            .slice(0, MAX_PLAYERS)
            .map((d) => readDirectoryEntry(d.id, d.data()))
        )
      )
      .catch((err) => setError(err.message))
  }, [uid])

  // Cities people actually listed, spelled the way most of them wrote it.
  const cities = useMemo(() => {
    const byKey = new Map<string, Map<string, number>>()
    for (const player of players ?? []) {
      const key = cityKey(player.city)
      if (!key) continue
      const spellings = byKey.get(key) ?? new Map<string, number>()
      const spelling = player.city.trim()
      spellings.set(spelling, (spellings.get(spelling) ?? 0) + 1)
      byKey.set(key, spellings)
    }
    return [...byKey.entries()]
      .map(([key, spellings]) => ({
        key,
        label: [...spellings.entries()].sort((a, b) => b[1] - a[1])[0][0],
        count: [...spellings.values()].reduce((a, b) => a + b, 0),
      }))
      .sort((a, b) => a.label.localeCompare(b.label))
  }, [players])

  const shown = (players ?? []).filter(
    (player) =>
      (!city || cityKey(player.city) === city) &&
      (!experience || player.experience === experience)
  )
  const filtered = Boolean(city || experience)

  if (error) return <p className="text-sm text-destructive">{error}</p>
  if (players === null)
    return <p className="text-sm text-muted-foreground">Loading players…</p>

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="City" htmlFor="filter-city">
          <select
            id="filter-city"
            value={city}
            onChange={(event) => setCity(event.target.value)}
            className={selectClass}
          >
            <option value="">Any city</option>
            {cities.map((option) => (
              <option key={option.key} value={option.key}>
                {option.label} ({option.count})
              </option>
            ))}
          </select>
        </Field>
        <Field label="Experience" htmlFor="filter-experience">
          <select
            id="filter-experience"
            value={experience}
            onChange={(event) =>
              setExperience(event.target.value as Experience | "")
            }
            className={selectClass}
          >
            <option value="">Any experience</option>
            {EXPERIENCE_LEVELS.map((level) => (
              <option key={level.id} value={level.id}>
                {level.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          {shown.length} {shown.length === 1 ? "player" : "players"}
          {filtered ? ` of ${players.length}` : ""}
        </span>
        {filtered ? (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setCity("")
              setExperience("")
            }}
          >
            Clear filters
          </Button>
        ) : null}
      </div>

      {shown.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {players.length === 0
            ? "No other public profiles yet."
            : "No players match those filters."}
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {shown.map((entry) => (
            <li key={entry.uid} className="flex items-center gap-3 py-3">
              <ProfileLink uid={entry.uid} className="flex-1">
                <PersonAvatar uid={entry.uid} fallback={entry.displayName} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">
                    <PersonName uid={entry.uid} fallback={entry.displayName} />
                  </p>
                  <ProfileMeta entry={entry} />
                  {entry.bio ? (
                    <p className="line-clamp-1 text-xs text-muted-foreground">
                      {entry.bio}
                    </p>
                  ) : null}
                </div>
              </ProfileLink>
              {action ? action(entry) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** What a private profile sees instead of the list. */
export function PlayerDirectoryLocked() {
  return (
    <p className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
      Only public profiles can browse other players.{" "}
      <Link href="/profile" className="text-foreground underline">
        Make your profile public
      </Link>{" "}
      to see everyone who&apos;s looking for a table. You can still search by
      name below.
    </p>
  )
}
