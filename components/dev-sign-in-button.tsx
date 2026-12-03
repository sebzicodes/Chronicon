"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import {
  createUserWithEmailAndPassword,
  deleteUser,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth"
import { FirebaseError } from "firebase/app"
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore"

import { Button } from "@/components/ui/button"
import { seedDevContent } from "@/lib/dev-seed"
import { deleteDungeon } from "@/lib/dungeon-draft"
import { auth, db } from "@/lib/firebase"

const DEV_NAME = "Dev Adventurer"

// Top-level library collections, owned via an `owner` field.
const LIBRARY_COLLECTIONS = [
  "characters",
  "npcs",
  "creatures",
  "items",
  "lore",
] as const

/**
 * Delete everything the user owns: their profile, their library
 * (characters, NPCs, creatures), and every dungeon they're master of,
 * including subcollections.
 */
async function deleteOwnedData(uid: string) {
  // Tolerate failure: a leftover profile under the old uid is harmless, and
  // this keeps dev sign-in working before the users rules are deployed.
  await deleteDoc(doc(db, "users", uid)).catch(() => {})
  await deleteDoc(doc(db, "directory", uid)).catch(() => {})
  // Inbox and friendships (tolerate failure before their rules are deployed).
  await getDocs(collection(db, "users", uid, "inbox"))
    .then((docs) => Promise.all(docs.docs.map((d) => deleteDoc(d.ref))))
    .catch(() => {})
  await getDocs(
    query(
      collection(db, "friendships"),
      where("members", "array-contains", uid)
    )
  )
    .then((docs) => Promise.all(docs.docs.map((d) => deleteDoc(d.ref))))
    .catch(() => {})
  await Promise.all(
    LIBRARY_COLLECTIONS.map(async (name) => {
      const docs = await getDocs(
        query(collection(db, name), where("owner", "==", uid))
      )
      await Promise.all(docs.docs.map((d) => deleteDoc(d.ref)))
    })
  )
  const dungeons = await getDocs(
    query(collection(db, "dungeons"), where("master", "==", uid))
  )
  await Promise.all(dungeons.docs.map((dungeon) => deleteDungeon(dungeon.ref)))
}

/**
 * DEV ONLY: one-click sign-in with a test account whose credentials come from
 * `.env.local` (NEXT_PUBLIC_DEV_EMAIL / NEXT_PUBLIC_DEV_PASSWORD, gitignored).
 * Renders nothing unless running `next dev` with both vars set, so it never
 * appears in a production build.
 *
 * Every sign-in starts from a blank slate: if the account already exists, its
 * dungeons are deleted, then the Firebase user itself is deleted and created
 * again, so it gets a fresh uid and "new user" metadata. Then it gets the
 * sample content in lib/dev-seed.ts (a dungeon, character, NPC and creature
 * per rule system) so there's something to test with straight away.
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
      const { user } = await createUserWithEmailAndPassword(
        auth,
        email!,
        password!
      )
      // Same starting profile a real sign-up gets.
      await updateProfile(user, { displayName: DEV_NAME })
      await setDoc(doc(db, "users", user.uid), {
        displayName: DEV_NAME,
        bio: "",
        tags: [],
        createdAt: serverTimestamp(),
      }).catch(() => {})
      setStatus("Adding sample content…")
      await seedDevContent(user.uid)
      router.push("/dashboard")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
      setStatus(null)
    }
  }

  return (
    <div className="mt-6 flex flex-col gap-2 rounded-lg border border-dashed border-border p-3">
      <p className="text-xs text-muted-foreground">
        Dev only — signs in as {email}, reset to a fresh account with sample
        content each time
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
