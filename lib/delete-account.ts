// Deletes everything a user has in Firestore, as that user (so
// firestore.rules apply). Used by Profile → Delete account (before the
// sign-in itself is deleted) and by the dev account's reset. Each part
// tolerates failure, so one missing permission can't stop the rest.

import {
  arrayRemove,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  query,
  updateDoc,
  where,
  type DocumentReference,
} from "firebase/firestore"

import { deleteDungeon } from "@/lib/dungeon-draft"
import { db } from "@/lib/firebase"

/** Top-level library collections, owned through an `owner` field. */
const LIBRARY_COLLECTIONS = [
  "characters",
  "npcs",
  "creatures",
  "items",
  "lore",
  "maps",
] as const

const quietly = (p: Promise<unknown>) => p.catch(() => {})

async function deleteAll(refs: DocumentReference[]) {
  await Promise.all(refs.map((r) => quietly(deleteDoc(r))))
}

export async function deleteAccountData(uid: string) {
  // Profile, username claim, public listing, handle + photo, backup codes.
  await quietly(
    getDoc(doc(db, "users", uid)).then((profile) => {
      const username = profile.data()?.username
      return username ? deleteDoc(doc(db, "usernames", username)) : undefined
    })
  )
  for (const path of ["directory", "handles", "recovery"])
    await quietly(deleteDoc(doc(db, path, uid)))
  await quietly(
    getDocs(collection(db, "users", uid, "inbox")).then((d) =>
      deleteAll(d.docs.map((x) => x.ref))
    )
  )
  await quietly(deleteDoc(doc(db, "users", uid)))

  // Friendships and conversations (messages first).
  await quietly(
    getDocs(
      query(
        collection(db, "friendships"),
        where("members", "array-contains", uid)
      )
    ).then((d) => deleteAll(d.docs.map((x) => x.ref)))
  )
  await quietly(
    getDocs(
      query(collection(db, "chats"), where("members", "array-contains", uid))
    ).then((chats) =>
      Promise.all(
        chats.docs.map(async (chat) => {
          const messages = await getDocs(collection(chat.ref, "messages"))
          await deleteAll(messages.docs.map((m) => m.ref))
          await quietly(deleteDoc(chat.ref))
        })
      )
    )
  )

  // Collectives: delete the ones they own; in others, remove their posts
  // and dungeon summaries, then leave.
  await quietly(
    getDocs(
      query(
        collection(db, "collectives"),
        where("members", "array-contains", uid)
      )
    ).then((collectives) =>
      Promise.all(
        collectives.docs.map(async (c) => {
          if (c.data().owner === uid) {
            for (const sub of ["posts", "dungeons"]) {
              const docs = await getDocs(collection(c.ref, sub))
              await deleteAll(docs.docs.map((d) => d.ref))
            }
            await quietly(deleteDoc(c.ref))
            return
          }
          const [posts, dungeons] = await Promise.all([
            getDocs(
              query(collection(c.ref, "posts"), where("from", "==", uid))
            ),
            getDocs(
              query(collection(c.ref, "dungeons"), where("master", "==", uid))
            ),
          ])
          await deleteAll([...posts.docs, ...dungeons.docs].map((d) => d.ref))
          await quietly(
            updateDoc(c.ref, {
              members: arrayRemove(uid),
              [`memberNames.${uid}`]: deleteField(),
            })
          )
        })
      )
    )
  )

  // Library.
  await Promise.all(
    LIBRARY_COLLECTIONS.map((name) =>
      quietly(
        getDocs(query(collection(db, name), where("owner", "==", uid))).then(
          (d) => deleteAll(d.docs.map((x) => x.ref))
        )
      )
    )
  )

  // Dungeons they play in: their character, then leave.
  await quietly(
    getDocs(
      query(collection(db, "dungeons"), where("players", "array-contains", uid))
    ).then((joined) =>
      Promise.all(
        joined.docs.map(async (d) => {
          await quietly(deleteDoc(doc(d.ref, "party", uid)))
          await quietly(updateDoc(d.ref, { players: arrayRemove(uid) }))
        })
      )
    )
  )

  // Dungeons they run, with everything in them.
  await quietly(
    getDocs(query(collection(db, "dungeons"), where("master", "==", uid))).then(
      (d) => Promise.all(d.docs.map((x) => quietly(deleteDungeon(x.ref))))
    )
  )
}
