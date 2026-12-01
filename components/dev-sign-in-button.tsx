"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth"
import { FirebaseError } from "firebase/app"

import { Button } from "@/components/ui/button"
import { auth } from "@/lib/firebase"

/**
 * DEV ONLY: one-click sign-in with a test account whose credentials come from
 * `.env.local` (NEXT_PUBLIC_DEV_EMAIL / NEXT_PUBLIC_DEV_PASSWORD, gitignored).
 * Renders nothing unless running `next dev` with both vars set, so it never
 * appears in a production build. Creates the account on first use.
 */
export function DevSignInButton() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (process.env.NODE_ENV !== "development") return null

  const email = process.env.NEXT_PUBLIC_DEV_EMAIL
  const password = process.env.NEXT_PUBLIC_DEV_PASSWORD
  if (!email || !password) return null

  async function signIn() {
    setBusy(true)
    setError(null)
    try {
      try {
        await signInWithEmailAndPassword(auth, email!, password!)
      } catch (err) {
        // First run: the test account doesn't exist yet, so create it.
        // (Firebase reports a missing user as invalid-credential when email
        // enumeration protection is on.)
        if (
          err instanceof FirebaseError &&
          (err.code === "auth/user-not-found" ||
            err.code === "auth/invalid-credential")
        ) {
          await createUserWithEmailAndPassword(auth, email!, password!)
        } else {
          throw err
        }
      }
      router.push("/dashboard")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
      setBusy(false)
    }
  }

  return (
    <div className="mt-6 flex flex-col gap-2 rounded-lg border border-dashed border-border p-3">
      <p className="text-xs text-muted-foreground">
        Dev only — signs in as {email}
      </p>
      <Button type="button" variant="outline" onClick={signIn} disabled={busy}>
        {busy ? "Signing in…" : "Dev sign in"}
      </Button>
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  )
}
