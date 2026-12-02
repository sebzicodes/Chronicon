"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import {
  createUserWithEmailAndPassword,
  deleteUser,
  signInWithEmailAndPassword,
} from "firebase/auth"
import { FirebaseError } from "firebase/app"
import {
  collection,
  deleteDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore"

import { Button } from "@/components/ui/button"
import { auth, db } from "@/lib/firebase"

// Subcollections under each dungeon. Firestore doesn't cascade deletes, so
// these must be emptied before the dungeon doc itself (their rules check the
// parent dungeon's `master`, which fails once the parent is gone).
const DUNGEON_SUBCOLLECTIONS = ["items", "npcs", "creatures"] as const

/** Delete every dungeon the user is master of, including subcollections. */
async function deleteOwnedData(uid: string) {
  const dungeons = await getDocs(
    query(collection(db, "dungeons"), where("master", "==", uid))
  )
  await Promise.all(
    dungeons.docs.map(async (dungeon) => {
      await Promise.all(
        DUNGEON_SUBCOLLECTIONS.map(async (sub) => {
          const docs = await getDocs(collection(dungeon.ref, sub))
          await Promise.all(docs.docs.map((d) => deleteDoc(d.ref)))
        })
      )
      await deleteDoc(dungeon.ref)
    })
  )
}

/**
 * DEV ONLY: one-click sign-in with a test account whose credentials come from
 * `.env.local` (NEXT_PUBLIC_DEV_EMAIL / NEXT_PUBLIC_DEV_PASSWORD, gitignored).
 * Renders nothing unless running `next dev` with both vars set, so it never
 * appears in a production build.
 *
 * Every sign-in starts from a blank slate: if the account already exists, its
 * dungeons are deleted, then the Firebase user itself is deleted and created
 * again, so it gets a fresh uid and "new user" metadata.
 */
export function DevSignInButton() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<string | null>(null)

  if (process.env.NODE_ENV !== "development") return null

  const email = process.env.NEXT_PUBLIC_DEV_EMAIL
  const password = process.env.NEXT_PUBLIC_DEV_PASSWORD
  if (!email || !password) return null

  async function signIn() {
    setStatus("Signing in…")
    setError(null)
    try {
      try {
        const { user } = await signInWithEmailAndPassword(
          auth,
          email!,
          password!
        )
        setStatus("Resetting dev account…")
        await deleteOwnedData(user.uid)
        // Just signed in, so this satisfies Firebase's "recent login" rule.
        await deleteUser(user)
      } catch (err) {
        // No account yet (first run, or a previous reset stopped after
        // deleting the user). Firebase reports a missing user as
        // invalid-credential when email enumeration protection is on.
        if (!(
          err instanceof FirebaseError &&
          (err.code === "auth/user-not-found" ||
            err.code === "auth/invalid-credential")
        )) {
          throw err
        }
      }
      await createUserWithEmailAndPassword(auth, email!, password!)
      router.push("/dashboard")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
      setStatus(null)
    }
  }

  return (
    <div className="mt-6 flex flex-col gap-2 rounded-lg border border-dashed border-border p-3">
      <p className="text-xs text-muted-foreground">
        Dev only — signs in as {email}, reset to a brand-new account each time
      </p>
      <Button
        type="button"
        variant="outline"
        onClick={signIn}
        disabled={status !== null}
      >
        {status ?? "Dev sign in"}
      </Button>
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  )
}
