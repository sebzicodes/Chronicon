"use client"

import { useParams, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useRef, useState, type FormEvent } from "react"
import {
  collection,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore"

import { Field, inputClass, textareaClass } from "@/components/form-fields"
import { VisibilityPicker } from "@/components/visibility"
import { useWizardHistory, WizardFrame } from "@/components/wizard-frame"
import { useRequireAuth } from "@/hooks/use-require-auth"
import {
  isLoreKind,
  LORE_BODY_MAX,
  LORE_KINDS,
  LORE_TITLE_MAX,
  readLoreEntry,
  validateLore,
  type LoreKind,
} from "@/lib/dungeon-lore"
import { keepDungeon } from "@/lib/dungeon-draft"
import { db } from "@/lib/firebase"
import { withTimeout } from "@/lib/save"
import type { Visibility } from "@/lib/visibility"

function Loading() {
  return (
    <div className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">
      Loading…
    </div>
  )
}

/**
 * Full-screen form for one lore entry or backstory in a dungeon, opened from
 * the lobby's Lore / Backstories panels. `?kind=lore|backstory` creates one,
 * `?edit={id}` edits one. Saving goes back to the lobby with it outlined.
 */
export default function LoreFormPage() {
  const { user, loading } = useRequireAuth()
  if (loading || !user) return <Loading />
  return (
    <Suspense fallback={<Loading />}>
      <LoreForm />
    </Suspense>
  )
}

type Draft = {
  kind: LoreKind
  title: string
  body: string
  visibility: Visibility
}

function LoreForm() {
  const { id: dungeonId } = useParams<{ id: string }>()
  const params = useSearchParams()
  const editId = params.get("edit")
  const kindParam = params.get("kind")

  const [draft, setDraft] = useState<Draft | null>(
    editId
      ? null
      : {
          kind: isLoreKind(kindParam) ? kindParam : "lore",
          title: "",
          body: "",
          visibility: "private",
        }
  )
  const [loadError, setLoadError] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [npcNames, setNpcNames] = useState<string[]>([])
  // Reserved on the first save, reused by retries (lib/save.ts).
  const newId = useRef<string | null>(null)
  const nav = useWizardHistory(0, () => {})

  useEffect(() => {
    if (!editId) return
    getDoc(doc(db, "dungeons", dungeonId, "lore", editId))
      .then((snapshot) => {
        if (!snapshot.exists()) {
          setLoadError("That entry doesn't exist any more.")
          return
        }
        const entry = readLoreEntry(snapshot.id, snapshot.data())
        setDraft({
          kind: entry.kind,
          title: entry.title,
          body: entry.body,
          visibility: entry.visibility,
        })
      })
      .catch((err) => setLoadError(err.message))
  }, [dungeonId, editId])

  // Backstories are usually about this dungeon's NPCs: offer their names.
  useEffect(() => {
    if (draft?.kind !== "backstory") return
    getDocs(collection(db, "dungeons", dungeonId, "npcs"))
      .then((snapshot) =>
        setNpcNames(snapshot.docs.map((d) => String(d.data().name ?? "")))
      )
      .catch(() => {})
  }, [dungeonId, draft?.kind])

  if (loadError) {
    return (
      <div className="flex min-h-svh items-center justify-center px-6 text-sm text-destructive">
        {loadError}
      </div>
    )
  }
  if (!draft) return <Loading />

  const info = LORE_KINDS[draft.kind]

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((prev) => (prev ? { ...prev, [key]: value } : prev))
  }

  function cancel(to?: string) {
    if (
      !editId &&
      (draft!.title.trim() || draft!.body.trim()) &&
      !window.confirm(`Discard this ${info.singular}?`)
    )
      return
    nav.leave(to ?? `/dungeons/${dungeonId}#${draft!.kind}`)
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!draft) return
    const problem = validateLore(draft.title, draft.body)
    if (problem) {
      setError(problem)
      return
    }
    setError(null)
    setSubmitting(true)
    const fields = {
      kind: draft.kind,
      title: draft.title.trim(),
      body: draft.body.trim(),
      visibility: draft.visibility,
    }
    try {
      let savedId: string
      if (editId) {
        await withTimeout(
          updateDoc(doc(db, "dungeons", dungeonId, "lore", editId), {
            ...fields,
            listed: false,
          })
        )
        savedId = editId
      } else {
        newId.current ??= doc(collection(db, "dungeons", dungeonId, "lore")).id
        savedId = newId.current
        await withTimeout(
          setDoc(doc(db, "dungeons", dungeonId, "lore", savedId), {
            ...fields,
            createdAt: serverTimestamp(),
          })
        )
      }
      await withTimeout(keepDungeon(dungeonId))
      nav.leave(`/dungeons/${dungeonId}?created=${draft.kind}/${savedId}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
      setSubmitting(false)
    }
  }

  const title = editId ? `Edit ${info.singular}` : `Create ${info.singular}`

  return (
    <WizardFrame
      heading={title}
      stepTitles={[title]}
      stepIndex={0}
      title={title}
      hint={
        draft.kind === "lore"
          ? "History, places, legends and rumors of this dungeon's world."
          : "Who someone was before the story began: where they come from, what they want, what they hide."
      }
      error={error}
      submitting={submitting}
      submitLabel={editId ? "Save" : "Create"}
      submittingLabel={editId ? "Saving…" : "Creating…"}
      onCancel={() => cancel()}
      onHome={() => cancel("/dashboard")}
      onBack={() => cancel()}
      onSubmit={onSubmit}
    >
      <div className="flex flex-col gap-5">
        <Field label={info.titleLabel} htmlFor="lore-title">
          <input
            id="lore-title"
            autoFocus
            maxLength={LORE_TITLE_MAX}
            list={npcNames.length > 0 ? "lore-npc-names" : undefined}
            value={draft.title}
            placeholder={info.titlePlaceholder}
            onChange={(event) => update("title", event.target.value)}
            className={inputClass}
          />
          {npcNames.length > 0 ? (
            <datalist id="lore-npc-names">
              {npcNames.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
          ) : null}
        </Field>
        <Field label="Text" htmlFor="lore-body">
          <textarea
            id="lore-body"
            maxLength={LORE_BODY_MAX}
            value={draft.body}
            placeholder={info.bodyPlaceholder}
            onChange={(event) => update("body", event.target.value)}
            className={`${textareaClass} min-h-64`}
          />
        </Field>
        <Field label={`Who can see this ${info.singular}`}>
          <VisibilityPicker
            value={draft.visibility}
            onChange={(visibility) => update("visibility", visibility)}
            extraNote="Shared entries are shown to your players and to anyone who can see this dungeon."
          />
        </Field>
      </div>
    </WizardFrame>
  )
}
