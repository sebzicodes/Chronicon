"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"

import { useAuth } from "@/hooks/use-auth"

/** Like useAuth, but sends signed-out visitors to /login. */
export function useRequireAuth() {
  const auth = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!auth.loading && !auth.user) router.replace("/login")
  }, [auth.loading, auth.user, router])

  return auth
}
