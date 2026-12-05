"use client"

import { useSearchParams } from "next/navigation"
import { Suspense, useEffect, useRef, useState, type FormEvent } from "react"
import type { User } from "firebase/auth"
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore"

import { Field, inputClass, textareaClass } from "@/components/form-fields"
import { PublicWordsWarning, VisibilityPicker } from "@/components/visibility"
import { useWizardHistory, WizardFrame } from "@/components/wizard-frame"
import { useRequireAuth } from "@/hooks/use-require-auth"
import {
  LORE_BODY_MAX,
  LORE_KINDS,
  LORE_TITLE_MAX,
  validateLore,
} from "@/lib/dungeon-lore"
import { db } from "@/lib/firebase"
import {
  LIBRARY_LORE,
  readLibraryLore,
  type LibraryLoreKind,
} from "@/lib/library-lore"
import { withTimeout } from "@/lib/save"
import type { Rating } from "@/lib/moderation/publishing"
import type { Visibility } from "@/lib/visibility"

function Loading() {
  return (
    <div className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">
      Loading…
    </div>
  )
}

function Message({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh items-center justify-center px-6 text-sm text-destructive">
      {children}
    </div>
  )
}

/**
 * Full-screen form for one library lore entry or backstory: creates one, or
 * edits one with `?edit={id}`. Saving goes back to the list with it
 * highlighted.
 */
export function LibraryLoreFormPage({ kind }: { kind: LibraryLoreKind }) {
  const { user, loading } = useRequireAuth()
  if (loading || !user) return <Loading />
  return (
    <Suspense fallback={<Loading />}>
      <LibraryLoreForm user={user} kind={kind} />
    </Suspense>
  )
}

type Draft = {
  title: string
  body: string
  visibility: Visibility
  rating: Rating
}

function LibraryLoreForm({
  user,
  kind,
}: {
  user: User
  kind: LibraryLoreKind
}) {
  const info = LORE_KINDS[kind]
  const library = LIBRARY_LORE[kind]
  const editId = useSearchParams().get("edit")

  const [draft, setDraft] = useState<Draft | null>(
    editId
      ? null
      : { title: "", body: "", visibility: "private", rating: "general" }
  )
  const [loadError, setLoadError] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  // Reserved on the first save, reused by retries (lib/save.ts).
  const newId = useRef<string | null>(null)
  const nav = useWizardHistory(0, () => {})
  const [names, setNames] = useState<string[]>([])

  // Backstories are usually about the user's characters and NPCs: offer
  // their names.
  useEffect(() => {
    if (kind !== "backstory") return
    Promise.all(
      (["characters", "npcs"] as const).map((name) =>
        getDocs(
          query(collection(db, name), where("owner", "==", user.uid))
        ).then((snapshot) =>
          snapshot.docs.map((d) => String(d.data().name ?? ""))
        )
      )
    )
      .then((lists) => setNames([...new Set(lists.flat().filter(Boolean))]))
      .catch(() => {})
  }, [kind, user.uid])

  useEffect(() => {
    if (!editId) return
    getDoc(doc(db, "lore", editId))
      .then((snapshot) => {
        const data = snapshot.data()
        const entry = data ? readLibraryLore(snapshot.id, data) : null
        if (!entry || entry.owner !== user.uid || entry.kind !== kind) {
          setLoadError("That entry doesn't exist, or it isn't yours.")
          return
        }
        setDraft({
          title: entry.title,
          body: entry.body,
          visibility: entry.visibility,
          rating: entry.rating,
        })
      })
      .catch(() => setLoadError("That entry doesn't exist, or it isn't yours."))
  }, [editId, kind, user.uid])

  if (loadError) return <Message>{loadError}</Message>
  if (!draft) return <Loading />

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
    nav.leave(to ?? library.href)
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
      title: draft.title.trim(),
      body: draft.body.trim(),
      visibility: draft.visibility,
      rating: draft.rating,
    }
    try {
      if (editId) {
        // Unlisted until it's checked again (lib/moderation).
        await withTimeout(
          updateDoc(doc(db, "lore", editId), { ...fields, listed: false })
        )
        nav.leave(`${library.href}?updated=${editId}`)
      } else {
        newId.current ??= doc(collection(db, "lore")).id
        await withTimeout(
          setDoc(doc(db, "lore", newId.current), {
            ...fields,
            kind,
            owner: user.uid,
            createdAt: serverTimestamp(),
          })
        )
        nav.leave(`${library.href}?created=${newId.current}`)
      }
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
      hint={library.hint}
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
            list={names.length > 0 ? "lore-names" : undefined}
            value={draft.title}
            placeholder={library.titlePlaceholder}
            onChange={(event) => update("title", event.target.value)}
            className={inputClass}
          />
          {names.length > 0 ? (
            <datalist id="lore-names">
              {names.map((name) => (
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
            rating={draft.rating}
            onRatingChange={(rating) => update("rating", rating)}
          />
          <PublicWordsWarning
            visibility={draft.visibility}
            text={`${draft.title}\n${draft.body}`}
          />
        </Field>
      </div>
    </WizardFrame>
  )
}
