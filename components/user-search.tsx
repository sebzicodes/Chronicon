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

import { inputClass } from "@/components/form-fields"
import { UserAvatar } from "@/components/user-avatar"
import { db } from "@/lib/firebase"
import { searchKey, type DirectoryEntry } from "@/lib/profile"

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
      getDocs(
        query(
          collection(db, "directory"),
          orderBy("nameLower"),
          startAt(key),
          endAt(key + ""),
          limit(21)
        )
      )
        .then((snapshot) => {
          setError(null)
          setResults({
            key,
            entries: snapshot.docs
              .filter((d) => d.id !== uid)
              .slice(0, 20)
              .map((d) => ({
                uid: d.id,
                displayName: String(d.data().displayName ?? ""),
                bio: String(d.data().bio ?? ""),
                tags: (d.data().tags as string[] | undefined) ?? [],
              })),
          })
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
        aria-label="Search players by name"
        placeholder="Search players by name…"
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
              <UserAvatar name={entry.displayName} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{entry.displayName}</p>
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
              {action ? action(entry) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
