"use client"

import { useEffect, useState } from "react"
import { onAuthStateChanged, type User } from "firebase/auth"

import { auth } from "@/lib/firebase"

/**
 * Tracks the current Firebase auth user client-side. `loading` is true until
 * Firebase has resolved the initial auth state (it's async even for a
 * logged-out user), so callers should wait for `loading` to be false before
 * redirecting based on `user`.
 */
export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser)
      setLoading(false)
    })

    return unsubscribe
  }, [])

  return { user, loading }
}
