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
  getDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore"

import { Button } from "@/components/ui/button"
import { seedDevContent } from "@/lib/dev-seed"
import { deleteDungeon } from "@/lib/dungeon-draft"
import { auth, db } from "@/lib/firebase"
import { saveProfileDetails } from "@/lib/profile"

const DEV_NAME = "Dev Adventurer"
const DEV_USERNAME = "dev_adventurer"

// Top-level library collections, owned via an `owner` field.
const LIBRARY_COLLECTIONS = [
  "characters",
  "npcs",
  "creatures",
  "items",
  "lore",
  "maps",
] as const

/**
 * Delete everything the user owns: their profile, their library
 * (characters, NPCs, creatures), and every dungeon they're master of,
 * including subcollections.
 */
async function deleteOwnedData(uid: string) {
  // Release the username first, while the profile still says which it is.
  await getDoc(doc(db, "users", uid))
    .then((profile) => {
      const username = profile.data()?.username
      return username ? deleteDoc(doc(db, "usernames", username)) : undefined
    })
    .catch(() => {})
  // Tolerate failure: a leftover profile under the old uid is harmless, and
  // this keeps dev sign-in working before the users rules are deployed.
  await deleteDoc(doc(db, "users", uid)).catch(() => {})
  await deleteDoc(doc(db, "directory", uid)).catch(() => {})
  await deleteDoc(doc(db, "handles", uid)).catch(() => {})
  await deleteDoc(doc(db, "recovery", uid)).catch(() => {})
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
  // Collectives the dev account owns (posts first).
  await getDocs(query(collection(db, "collectives"), where("owner", "==", uid)))
    .then((owned) =>
      Promise.all(
        owned.docs.map(async (c) => {
          const posts = await getDocs(collection(c.ref, "posts"))
          await Promise.all(posts.docs.map((p) => deleteDoc(p.ref)))
          await deleteDoc(c.ref)
        })
      )
    )
    .catch(() => {})
  // Chats: messages first, then the conversation.
  await getDocs(
    query(collection(db, "chats"), where("members", "array-contains", uid))
  )
    .then((chats) =>
      Promise.all(
        chats.docs.map(async (chat) => {
          const messages = await getDocs(collection(chat.ref, "messages"))
          await Promise.all(messages.docs.map((m) => deleteDoc(m.ref)))
          await deleteDoc(chat.ref)
        })
      )
    )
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
      // Same profile a real sign-up gets after the details screen, so the
      // dashboard doesn't send the dev account to /welcome every time.
      await updateProfile(user, { displayName: DEV_NAME })
      const details = {
        displayName: DEV_NAME,
        experience: "experienced" as const,
        city: "Austin, TX",
        visibility: "private" as const,
      }
      await saveProfileDetails(user.uid, null, {
        ...details,
        username: DEV_USERNAME,
      }).catch(() =>
        // The name is still claimed by an account a reset didn't finish
        // cleaning up: take a numbered one instead.
        saveProfileDetails(user.uid, null, {
          ...details,
          username: `${DEV_USERNAME}_${Math.floor(1000 + Math.random() * 9000)}`,
        }).catch(() => {})
      )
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
