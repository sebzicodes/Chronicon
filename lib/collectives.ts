// Collectives: groups of players with their own page. Stored at
// `collectives/{id}`; the creator is the owner and first member. See
// documentation/firestore-schema.md; validation mirrored in firestore.rules.

import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from "firebase/firestore"

import { ensureNamesChecked } from "@/lib/api"
import { db } from "@/lib/firebase"
import { alwaysCleanError } from "@/lib/moderation/filter"
import { sendToInbox } from "@/lib/inbox"

/** Private: members only. Public: anyone signed in can see and find it. */
export type CollectivePrivacy = "private" | "public"

export const COLLECTIVE_PRIVACY: {
  id: CollectivePrivacy
  label: string
  description: string
}[] = [
  {
    id: "private",
    label: "Private",
    description: "Only members can see the page. People join by invite.",
  },
  {
    id: "public",
    label: "Public",
    description:
      "Anyone can find it under Discover and see the page, and anyone can join.",
  },
]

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
  /** Invited uids (may join even when private), until they join. */
  invited: string[]
  privacy: CollectivePrivacy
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
    invited: Array.isArray(data.invited) ? (data.invited as string[]) : [],
    privacy: data.privacy === "public" ? "public" : "private",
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
  fields: { name: string; description: string; privacy: CollectivePrivacy }
) {
  const problem = collectiveTextError(fields)
  if (problem) throw new Error(problem)
  const ref = doc(collection(db, "collectives"))
  await setDoc(ref, {
    name: fields.name.trim(),
    description: fields.description.trim(),
    owner: me.uid,
    members: [me.uid],
    memberNames: { [me.uid]: me.name },
    privacy: fields.privacy,
    createdAt: serverTimestamp(),
  })
  // Stamp the name and description as checked (needed for invites).
  await ensureNamesChecked("collectives", ref.id).catch(() => {})
  return ref.id
}

/**
 * A collective's name and description are seen by anyone invited, so they
 * must always be clean (lib/moderation; the server checks again).
 */
export function collectiveTextError(fields: {
  name: string
  description: string
}) {
  return alwaysCleanError(`${fields.name}\n${fields.description}`)
}

export async function updateCollective(
  id: string,
  fields: { name: string; description: string }
) {
  const problem = collectiveTextError(fields)
  if (problem) throw new Error(problem)
  await updateDoc(doc(db, "collectives", id), {
    name: fields.name.trim(),
    description: fields.description.trim(),
    // Unlisted until it's checked again (lib/moderation).
    listed: false,
  })
  await ensureNamesChecked("collectives", id)
}

export function setCollectivePrivacy(id: string, privacy: CollectivePrivacy) {
  return updateDoc(doc(db, "collectives", id), { privacy })
}

export function deleteCollective(id: string) {
  return deleteDoc(doc(db, "collectives", id))
}

// ---- Party (members) ------------------------------------------------------

/** Joins: public collectives, or private ones you've been invited to. */
export function joinCollective(id: string, me: { uid: string; name: string }) {
  return updateDoc(doc(db, "collectives", id), {
    members: arrayUnion(me.uid),
    [`memberNames.${me.uid}`]: me.name,
    invited: arrayRemove(me.uid),
  })
}

/** Leaves (the owner can't: they delete the collective instead). */
export function leaveCollective(id: string, uid: string) {
  return updateDoc(doc(db, "collectives", id), {
    members: arrayRemove(uid),
    [`memberNames.${uid}`]: deleteField(),
  })
}

/** Owner only: removes a member. */
export function removeMember(id: string, uid: string) {
  return leaveCollective(id, uid)
}

/**
 * Invites a friend: lets them join even if it's private, and drops an
 * invite in their inbox.
 */
export async function inviteToCollective(
  collective: Pick<Collective, "id" | "name">,
  me: { uid: string; name: string },
  friend: { uid: string; name: string }
) {
  // Invites need the name stamped as checked (firestore.rules).
  await ensureNamesChecked("collectives", collective.id)
  await updateDoc(doc(db, "collectives", collective.id), {
    invited: arrayUnion(friend.uid),
  })
  await sendToInbox(me, friend.uid, {
    type: "collective-invite",
    text: `${me.name} invited you to join ${collective.name}.`,
    collectiveId: collective.id,
    collectiveName: collective.name,
  })
}

// ---- Feed -----------------------------------------------------------------

export const POST_MAX = 2000

export type CollectivePost = {
  id: string
  from: string
  fromName: string
  text: string
  createdAt: Timestamp | null
}

export function readPost(
  id: string,
  data: Record<string, unknown>
): CollectivePost {
  return {
    id,
    from: String(data.from ?? ""),
    fromName: String(data.fromName ?? "Someone"),
    text: String(data.text ?? ""),
    createdAt: (data.createdAt as Timestamp | undefined) ?? null,
  }
}

/** Members post to the feed. */
export function postToCollective(
  id: string,
  me: { uid: string; name: string },
  text: string
) {
  return addDoc(collection(db, "collectives", id, "posts"), {
    from: me.uid,
    fromName: me.name.slice(0, 50),
    text: text.trim().slice(0, POST_MAX),
    createdAt: serverTimestamp(),
  })
}

/** The author or the owner deletes a post. */
export function deletePost(collectiveId: string, postId: string) {
  return deleteDoc(doc(db, "collectives", collectiveId, "posts", postId))
}

// ---- Dungeons -------------------------------------------------------------

/**
 * A dungeon linked to a collective, with its party, as a summary at
 * `collectives/{id}/dungeons/{dungeonId}`. The dungeon itself (and its
 * party) is private to its table, so its DM writes this summary when
 * adding it and refreshes it whenever they open the collective.
 */
export type CollectiveDungeon = {
  id: string
  name: string
  world: string
  system: string
  master: string
  masterName: string
  party: { uid: string; playerName: string; character: string }[]
  /** Players who joined but haven't picked a character yet. */
  waiting: number
  updatedAt: Timestamp | null
}

export function readCollectiveDungeon(
  id: string,
  data: Record<string, unknown>
): CollectiveDungeon {
  return {
    id,
    name: String(data.name ?? ""),
    world: String(data.world ?? ""),
    system: String(data.system ?? ""),
    master: String(data.master ?? ""),
    masterName: String(data.masterName ?? ""),
    party: Array.isArray(data.party)
      ? (data.party as CollectiveDungeon["party"])
      : [],
    waiting: typeof data.waiting === "number" ? data.waiting : 0,
    updatedAt: (data.updatedAt as Timestamp | undefined) ?? null,
  }
}

/**
 * DM only: writes (or refreshes) the summary of one of their dungeons on a
 * collective: name, world, system and who's playing which character.
 */
export async function shareDungeonWithCollective(
  collectiveId: string,
  dungeonId: string,
  me: { uid: string; name: string }
) {
  const dungeonRef = doc(db, "dungeons", dungeonId)
  const [dungeon, party] = await Promise.all([
    getDoc(dungeonRef),
    getDocs(collection(dungeonRef, "party")),
  ])
  const data = dungeon.data()
  if (!data) throw new Error("That dungeon no longer exists.")
  const players = Array.isArray(data.players) ? (data.players as string[]) : []
  const members = party.docs
    .filter((d) => players.includes(d.id))
    .map((d) => ({
      uid: d.id,
      playerName: String(d.data().playerName ?? "A player").slice(0, 100),
      character: String(d.data().name ?? "").slice(0, 100),
    }))
  await setDoc(doc(db, "collectives", collectiveId, "dungeons", dungeonId), {
    name: String(data.name ?? "").slice(0, 100),
    world: String(data.type ?? ""),
    system: String(data.system ?? ""),
    master: me.uid,
    masterName: me.name.slice(0, 50),
    party: members,
    waiting: Math.max(0, players.length - members.length),
    updatedAt: serverTimestamp(),
  })
}

/** The dungeon's DM or the collective's owner takes it off the page. */
export function unshareDungeon(collectiveId: string, dungeonId: string) {
  return deleteDoc(doc(db, "collectives", collectiveId, "dungeons", dungeonId))
}
