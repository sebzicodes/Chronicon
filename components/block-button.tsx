"use client"

import { useEffect, useState } from "react"
import { collection, doc, onSnapshot, query, where } from "firebase/firestore"

import { PersonName } from "@/components/person"
import { Button } from "@/components/ui/button"
import { callApi } from "@/lib/api"
import { db } from "@/lib/firebase"

/** Whether `me` has blocked `uid`, live (blocks/{me}_{uid}). */
function useBlocked(me: string, uid: string) {
  const [state, setState] = useState<{ key: string; blocked: boolean } | null>(
    null
  )
  const key = `${me}_${uid}`
  useEffect(
    () =>
      onSnapshot(
        doc(db, "blocks", key),
        (snap) => setState({ key, blocked: snap.exists() }),
        () => setState({ key, blocked: false })
      ),
    [key]
  )
  return state?.key === key ? state.blocked : null
}

export function setBlock(uid: string, block: boolean) {
  return callApi("/api/blocks", { uid, block })
}

/**
 * Block / Unblock someone (POST /api/blocks). Blocked people can't message,
 * invite or friend-request you, or open your profile (firestore.rules);
 * blocking also ends a friendship.
 */
export function BlockButton({
  me,
  uid,
  name,
}: {
  me: string
  uid: string
  name: string
}) {
  const blocked = useBlocked(me, uid)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  if (blocked === null) return null

  async function toggle() {
    if (
      !blocked &&
      !window.confirm(
        `Block ${name}? They won't be able to message, invite or friend-request you, or see your profile. You'll stop being friends.`
      )
    )
      return
    setBusy(true)
    setError(null)
    try {
      await setBlock(uid, !blocked)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't do that.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="self-start text-destructive"
        disabled={busy}
        onClick={toggle}
      >
        {blocked ? `Unblock ${name}` : `Block ${name}`}
      </Button>
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  )
}

/** Settings: everyone you've blocked, with Unblock. */
export function BlockedList({ me }: { me: string }) {
  const [blocked, setBlocked] = useState<string[] | null>(null)
  useEffect(
    () =>
      onSnapshot(
        query(collection(db, "blocks"), where("blocker", "==", me)),
        (snap) => setBlocked(snap.docs.map((d) => String(d.get("blocked")))),
        () => setBlocked([])
      ),
    [me]
  )
  if (!blocked) return <p className="text-sm text-muted-foreground">Loading…</p>
  if (blocked.length === 0)
    return (
      <p className="text-sm text-muted-foreground">
        You haven&apos;t blocked anyone.
      </p>
    )
  return (
    <ul className="flex flex-col divide-y divide-border">
      {blocked.map((uid) => (
        <li key={uid} className="flex items-center justify-between gap-3 py-2">
          <PersonName
            uid={uid}
            fallback="Someone"
            className="truncate text-sm"
          />
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setBlock(uid, false).catch(() => {})}
          >
            Unblock
          </Button>
        </li>
      ))}
    </ul>
  )
}
