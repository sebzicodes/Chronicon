// Collectives: groups of players with their own page. Stored at
// `collectives/{id}`; the creator is the owner and first member. See
// documentation/firestore-schema.md; validation mirrored in firestore.rules.

import {
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from "firebase/firestore"

import { db } from "@/lib/firebase"

export const COLLECTIVE_NAME_MAX = 60
export const COLLECTIVE_DESCRIPTION_MAX = 1000

export type Collective = {
  id: string
  name: string
  description: string
  owner: string
  /** Member uids (the Party). The owner is always one of them. */
  members: string[]
  /** uid → display name, for listing members without reading profiles. */
  memberNames: Record<string, string>
  createdAt: Timestamp | null
}

export function readCollective(
  id: string,
  data: Record<string, unknown>
): Collective {
  return {
    id,
    name: String(data.name ?? ""),
    description: String(data.description ?? ""),
    owner: String(data.owner ?? ""),
    members: Array.isArray(data.members) ? (data.members as string[]) : [],
    memberNames: (data.memberNames ?? {}) as Record<string, string>,
    createdAt: (data.createdAt as Timestamp | undefined) ?? null,
  }
}

/** Returns an error message, or null when the fields can be saved. */
export function validateCollective(fields: {
  name: string
  description: string
}) {
  if (!fields.name.trim()) return "Give the collective a name."
  if (fields.name.length > COLLECTIVE_NAME_MAX)
    return `Names are ${COLLECTIVE_NAME_MAX} characters max.`
  if (fields.description.length > COLLECTIVE_DESCRIPTION_MAX)
    return `Descriptions are ${COLLECTIVE_DESCRIPTION_MAX} characters max.`
  return null
}

/** Creates a collective with the user as owner and only member. */
export async function createCollective(
  me: { uid: string; name: string },
  fields: { name: string; description: string }
) {
  const ref = doc(collection(db, "collectives"))
  await setDoc(ref, {
    name: fields.name.trim(),
    description: fields.description.trim(),
    owner: me.uid,
    members: [me.uid],
    memberNames: { [me.uid]: me.name },
    createdAt: serverTimestamp(),
  })
  return ref.id
}

export function updateCollective(
  id: string,
  fields: { name: string; description: string }
) {
  return updateDoc(doc(db, "collectives", id), {
    name: fields.name.trim(),
    description: fields.description.trim(),
  })
}

export function deleteCollective(id: string) {
  return deleteDoc(doc(db, "collectives", id))
}
