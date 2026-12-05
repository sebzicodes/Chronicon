"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"

import { PersonName } from "@/components/person"
import { Button } from "@/components/ui/button"
import { saveLibraryCopy } from "@/lib/library-copy"

/**
 * On someone else's shared library entry (item, character, NPC, creature,
 * lore, backstory): who made it, and "Save a copy to my library". The copy
 * is private and the saver's own; `fields` must be only what that
 * collection's firestore.rules allow (owner, visibility and createdAt are
 * added here). Lands on the new copy at `${hrefBase}/{newId}`.
 */
export function SaveCopy({
  uid,
  owner,
  collectionName,
  fields,
  hrefBase,
}: {
  uid: string
  owner: string
  collectionName: string
  fields: Record<string, unknown>
  hrefBase: string
}) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function save() {
    setSaving(true)
    setError(null)
    try {
      const newId = await saveLibraryCopy(uid, collectionName, fields)
      router.push(`${hrefBase}/${newId}`)
    } catch (err) {
      setSaving(false)
      setError(err instanceof Error ? err.message : "Couldn't save a copy.")
    }
  }

  return (
    <section className="sec-section sec-top flex flex-col gap-3 self-start rounded-xl border border-border bg-card p-5">
      <p className="text-sm text-muted-foreground">
        Made by{" "}
        <PersonName
          uid={owner}
          fallback="someone else"
          className="font-medium text-foreground"
        />
        . Save your own copy to edit it or use it in your dungeons.
      </p>
      <Button className="self-start" disabled={saving} onClick={save}>
        {saving ? "Saving…" : "Save a copy to my library"}
      </Button>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </section>
  )
}
