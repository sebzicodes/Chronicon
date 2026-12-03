"use client"

import { useParams } from "next/navigation"

import { NewEntityPage } from "@/components/new-entity-page"
import { kindFromCollection } from "@/lib/entities"

/** Creation wizard with the kind fixed (characters, npcs or creatures). */
export default function NewKindPage() {
  const { kind } = useParams<{ kind: string }>()
  const info = kindFromCollection(kind)

  if (!info) {
    return (
      <div className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">
        There&apos;s nothing to create here.
      </div>
    )
  }
  return <NewEntityPage kind={info.kind} />
}
