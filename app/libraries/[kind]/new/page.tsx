"use client"

import { useParams, useSearchParams } from "next/navigation"
import { Suspense } from "react"

import { CreateEntityWizard } from "@/components/create-entity-wizard"
import { useRequireAuth } from "@/hooks/use-require-auth"
import { kindFromCollection } from "@/lib/entities"
import { isSystemId } from "@/lib/systems"

function Loading() {
  return (
    <div className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">
      Loading…
    </div>
  )
}

/**
 * Full-screen creation for a character, NPC or creature.
 * `?system=strict|creative&dungeon={id}` (from a dungeon's dashboard) fixes
 * the system to that dungeon's and adds the result to it.
 */
export default function NewEntityPage() {
  return (
    <Suspense fallback={<Loading />}>
      <NewEntity />
    </Suspense>
  )
}

function NewEntity() {
  const { kind } = useParams<{ kind: string }>()
  const searchParams = useSearchParams()
  const { user, loading } = useRequireAuth()
  const info = kindFromCollection(kind)

  if (loading || !user) return <Loading />
  if (!info) {
    return (
      <div className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">
        There&apos;s nothing to create here.
      </div>
    )
  }

  const system = searchParams.get("system")
  const presetSystem = isSystemId(system) ? system : undefined
  const dungeonId = presetSystem
    ? (searchParams.get("dungeon") ?? undefined)
    : undefined

  return (
    <CreateEntityWizard
      kind={info.kind}
      presetSystem={presetSystem}
      dungeonId={dungeonId}
    />
  )
}
