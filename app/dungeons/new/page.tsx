"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"

import { CreateDungeonWizard } from "@/components/create-dungeon-wizard"
import { useAuth } from "@/hooks/use-auth"

export default function NewDungeonPage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login")
    }
  }, [loading, user, router])

  if (loading || !user) {
    return (
      <div className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">
        Loading…
      </div>
    )
  }

  return <CreateDungeonWizard />
}
