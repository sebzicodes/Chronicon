"use client"

import { useParams } from "next/navigation"
import { useEffect, useState } from "react"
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
 * Edit one of a dungeon's NPCs or creatures (its own copy, not the library
 * entry it came from) in the step-by-step wizard. Opened from Edit in the
 * lobby; saving goes back to the lobby with it outlined.
 */
export default function EditDungeonEntityPage() {
  const { id, collection, entryId } = useParams<{
    id: string
    collection: string
    entryId: string
  }>()
  const info = kindFromCollection(collection)
  const { user, loading } = useRequireAuth()
  const [loaded, setLoaded] = useState<{
    key: string
    entity: LibraryEntity | null
  } | null>(null)
  const key = `${id}/${collection}/${entryId}`

  useEffect(() => {
    if (!user || !info || info.kind === "character") return
    const k = `${id}/${info.collection}/${entryId}`
    // Read once: the wizard holds the draft, so live updates would fight it.
    getDoc(doc(db, "dungeons", id, info.collection, entryId)).then(
      (snapshot) => {
        const data = snapshot.data()
        setLoaded({
          key: k,
          entity: data ? toLibraryEntity(entryId, data) : null,
        })
      },
      () => setLoaded({ key: k, entity: null })
    )
  }, [user, info, id, entryId])

  if (!info || info.kind === "character")
    return <Message>There&apos;s nothing to edit here.</Message>
  if (loading || !user || loaded?.key !== key)
    return <Message>Loading…</Message>
  if (!loaded.entity) {
    return (
      <Message>
        That {info.singularLower} isn&apos;t in this dungeon (or it isn&apos;t
        yours).
      </Message>
    )
  }

  return (
    <CreateEntityWizard
      key={key}
      presetKind={info.kind}
      presetSystem={loaded.entity.system}
      presetWorld={loaded.entity.world}
      dungeonId={id}
      editing={loaded.entity}
    />
  )
}
