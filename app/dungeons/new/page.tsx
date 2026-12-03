"use client"

import { useSearchParams } from "next/navigation"
import { Suspense } from "react"
import type { User } from "firebase/auth"

import { CreateDungeonWizard } from "@/components/create-dungeon-wizard"
import { useOwnedEntity } from "@/hooks/use-library"
import { useRequireAuth } from "@/hooks/use-require-auth"

function Loading() {
  return (
    <div className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">
      Loading…
    </div>
  )
}

/**
 * Auth-gated dungeon wizard. `?with={collection}/{id}` (from the Dungeons
 * dashboard while picking a dungeon for a library entry) creates the dungeon
 * with that character, NPC or creature already in it.
 */
export default function NewDungeonPage() {
  const { user, loading } = useRequireAuth()
  if (loading || !user) return <Loading />
  return (
    <Suspense fallback={<Loading />}>
      <NewDungeon user={user} />
    </Suspense>
  )
}

function NewDungeon({ user }: { user: User }) {
  const forEntity = useOwnedEntity(user.uid, useSearchParams().get("with"))
  // Wait for the entity so the wizard starts with its system and world.
  if (forEntity === undefined) return <Loading />
  return <CreateDungeonWizard forEntity={forEntity ?? undefined} />
}
