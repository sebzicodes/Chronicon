// Copies someone else's shared library entry into your own library: a new
// doc in the same collection, owned by you and private. `fields` must hold
// only what that collection's firestore.rules allow (see
// lib/public-listings.ts for each category's `copy`).

import { addDoc, collection, serverTimestamp } from "firebase/firestore"

import { db } from "@/lib/firebase"

/** Returns the new copy's id. */
export async function saveLibraryCopy(
  uid: string,
  collectionName: string,
  fields: Record<string, unknown>
) {
  const ref = await addDoc(collection(db, collectionName), {
    ...fields,
    owner: uid,
    visibility: "private",
    createdAt: serverTimestamp(),
  })
  return ref.id
}
