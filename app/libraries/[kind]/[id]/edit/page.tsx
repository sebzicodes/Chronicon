"use client"

import { useParams, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useState } from "react"
import { doc, getDoc } from "firebase/firestore"

import { CreateEntityWizard } from "@/components/create-entity-wizard"
import { useRequireAuth } from "@/hooks/use-require-auth"
import {
  kindFromCollection,
  toLibraryEntity,
  type LibraryEntity,
} from "@/lib/entities"
import { db } from "@/lib/firebase"

function Message({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh items-center justify-center px-6 text-center text-sm text-muted-foreground">
      {children}
    </div>
  )
}

/**
 * Edit a character, NPC or creature in the same step-by-step wizard.
 * `?step=portrait` opens straight on that step (a character page's Edit
 * portrait).
 */
export default function EditEntityPage() {
  return (
    <Suspense>
      <EditEntity />
    </Suspense>
  )
}

function EditEntity() {
  const { kind, id } = useParams<{ kind: string; id: string }>()
  const startAt = useSearchParams().get("step") ?? undefined
  const info = kindFromCollection(kind)
  const { user, loading } = useRequireAuth()
  // Tagged with the id it was loaded for; null entity = missing / not yours.
  const [loaded, setLoaded] = useState<{
    id: string
    entity: LibraryEntity | null
  } | null>(null)

  useEffect(() => {
    if (!user || !info) return
    // Read once: the wizard holds the draft, so live updates would fight it.
    getDoc(doc(db, info.collection, id)).then(
      (snapshot) => {
        const data = snapshot.data()
        setLoaded({ id, entity: data ? toLibraryEntity(id, data) : null })
      },
      () => setLoaded({ id, entity: null })
    )
  }, [user, info, id])

  if (!info) return <Message>There&apos;s nothing to edit here.</Message>
  if (loading || !user || loaded?.id !== id) return <Message>Loading…</Message>
  if (!loaded.entity) {
    return (
      <Message>
        That {info.singularLower} doesn&apos;t exist (or isn&apos;t yours).
      </Message>
    )
  }

  return (
    <CreateEntityWizard
      key={id}
      presetKind={info.kind}
      presetSystem={loaded.entity.system}
      editing={loaded.entity}
      startAt={startAt}
    />
  )
}
