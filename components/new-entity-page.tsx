"use client"

import { useSearchParams } from "next/navigation"
import { Suspense } from "react"

import { CreateEntityWizard } from "@/components/create-entity-wizard"
import { useRequireAuth } from "@/hooks/use-require-auth"
import type { EntityKind } from "@/lib/entities"
import { findTemplate } from "@/lib/entity-templates"
import { isSystemId } from "@/lib/systems"
import { isWorldId } from "@/lib/worlds"

function Loading() {
  return (
    <div className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">
      Loading…
    </div>
  )
}

/**
 * Auth-gated creation wizard page. Query params preset steps:
 * `?system=strict|creative&world={type}&dungeon={id}` (from a dungeon's
 * dashboard: system and world are the dungeon's, and the result is added to
 * it).
 */
export function NewEntityPage({ kind }: { kind?: EntityKind }) {
  return (
    <Suspense fallback={<Loading />}>
      <NewEntity kind={kind} />
    </Suspense>
  )
}

function NewEntity({ kind }: { kind?: EntityKind }) {
  const searchParams = useSearchParams()
  const { user, loading } = useRequireAuth()

  if (loading || !user) return <Loading />

  const system = searchParams.get("system")
  const world = searchParams.get("world")
  const presetSystem = isSystemId(system) ? system : undefined
  const presetWorld = isWorldId(world) ? world : undefined
  const dungeonId =
    presetSystem && kind
      ? (searchParams.get("dungeon") ?? undefined)
      : undefined

  // ?template={id} (Templates page → Edit, then add): start from it.
  const templateId = searchParams.get("template")
  const template =
    kind && presetSystem && presetWorld && templateId
      ? findTemplate(kind, presetSystem, presetWorld, templateId)
      : null

  return (
    <CreateEntityWizard
      key={templateId ?? ""}
      presetKind={kind}
      presetSystem={presetSystem}
      presetWorld={presetWorld}
      dungeonId={dungeonId}
      template={template ?? undefined}
    />
  )
}
