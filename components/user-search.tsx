"use client"

import { useEffect, useState } from "react"
import {
  collection,
  endAt,
  getDocs,
  limit,
  orderBy,
  query,
  startAt,
} from "firebase/firestore"

import { PersonAvatar, PersonName } from "@/components/person"
import { inputClass } from "@/components/form-fields"
import { ProfileLink } from "@/components/profile-link"
import { db } from "@/lib/firebase"
import {
  experienceLabel,
  readDirectoryEntry,
  searchKey,
  type DirectoryEntry,
} from "@/lib/profile"

/**
 * Name search over public profiles (`directory`, see lib/profile.ts):
 * prefix match on the lowercased name, up to 20 results, excluding the
 * user. `action` renders a button per result (add friend, message…).
 */
export function UserSearch({
  uid,
  action,
}: {
  uid: string
  action?: (entry: DirectoryEntry) => React.ReactNode
}) {
  const [text, setText] = useState("")
  const [results, setResults] = useState<{
    key: string
    entries: DirectoryEntry[]
  } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const key = searchKey(text)

  useEffect(() => {
    if (key.length < 2) return
    // Wait for typing to pause before querying.
    const timer = setTimeout(() => {
      // Prefix match on the display name and on the username, merged.
      const byField = (field: "nameLower" | "username") =>
        getDocs(
          query(
            collection(db, "directory"),
            orderBy(field),
            startAt(key.replace(/^@/, "")),
            endAt(key.replace(/^@/, "") + "\uf8ff"),
            limit(21)
          )
        )
      Promise.all([byField("nameLower"), byField("username")])
        .then(([byName, byUsername]) => {
          const seen = new Set<string>()
          const entries: DirectoryEntry[] = []
          for (const d of [...byName.docs, ...byUsername.docs]) {
            if (d.id === uid || seen.has(d.id)) continue
            // People who blocked you.
            if ((d.data().hiddenFrom ?? []).includes(uid)) continue
            seen.add(d.id)
            entries.push(readDirectoryEntry(d.id, d.data()))
          }
          setError(null)
          setResults({ key, entries: entries.slice(0, 20) })
        })
        .catch((err) => setError(err.message))
    }, 300)
    return () => clearTimeout(timer)
  }, [key, uid])

  const current = results?.key === key ? results.entries : null

  return (
    <div className="flex flex-col gap-3">
      <input
        type="search"
        aria-label="Search players by username"
        placeholder="Search by @username…"
        value={text}
        onChange={(event) => setText(event.target.value)}
        className={inputClass}
      />
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {key.length < 2 ? (
        <p className="text-xs text-muted-foreground">
          Type at least two letters. Only players with a public profile show up.
        </p>
      ) : current === null ? (
        <p className="text-sm text-muted-foreground">Searching…</p>
      ) : current.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No public profiles match &ldquo;{text.trim()}&rdquo;.
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {current.map((entry) => (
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
                  {entry.tags.length ? (
                    <p className="truncate text-xs text-muted-foreground">
                      {entry.tags.join(" · ")}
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

/** "Veteran · Austin", skipping whatever is missing. */
export function ProfileMeta({
  entry,
}: {
  entry: Pick<DirectoryEntry, "experience" | "city">
}) {
  const parts = [experienceLabel(entry.experience), entry.city || null].filter(
    Boolean
  )
  if (parts.length === 0) return null
  return (
    <p className="truncate text-xs text-muted-foreground">
      {parts.join(" · ")}
    </p>
  )
}
