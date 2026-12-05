// Fields that are seen by others whatever the privacy setting, so they must
// always be clean (documentation/moderation.md, "Always-clean fields"):
// usernames, the public directory listing (username, bio, tags, links),
// and the names (plus a collective's description) that show up in invites,
// parties and inboxes. Explicit words and slurs are refused outright.
// Shared by the API routes and scripts/backfill-names.ts: relative imports.

import { FieldValue, type Firestore } from "firebase-admin/firestore"

import { alwaysCleanError } from "../moderation/filter.ts"
import { blockedBy } from "./blocks.ts"

export const NAMED_KINDS = {
  dungeons: { ownerField: "master", fields: ["name"] },
  characters: { ownerField: "owner", fields: ["name"] },
  collectives: { ownerField: "owner", fields: ["name", "description"] },
} as const

export type NamedKind = keyof typeof NAMED_KINDS

type Result = { ok: true } | { ok: false; status: number; error: string }

/**
 * Checks a dungeon's / character's / collective's always-public text and,
 * when clean, stamps `checkedNames` (server-only) with exactly that text.
 * firestore.rules only allow invites, party joins and invitee access while
 * the stamp still matches the current name.
 */
export async function checkNames(
  db: Firestore,
  kind: NamedKind,
  id: string,
  uid: string | null
): Promise<Result> {
  const info = NAMED_KINDS[kind]
  const ref = db.doc(`${kind}/${id}`)
  const snap = await ref.get()
  if (!snap.exists)
    return { ok: false, status: 404, error: "That doesn't exist." }
  if (uid !== null && snap.get(info.ownerField) !== uid)
    return { ok: false, status: 403, error: "Only its owner can do that." }
  const values: Record<string, string> = {}
  for (const field of info.fields) {
    const value = String(snap.get(field) ?? "")
    const error = alwaysCleanError(value)
    if (error) {
      await ref.update({ checkedNames: FieldValue.delete() })
      return {
        ok: false,
        status: 400,
        error:
          field === "name"
            ? "That name contains words that aren't allowed here. Please choose another."
            : "That description contains words that aren't allowed here.",
      }
    }
    values[field] = value
  }
  await ref.update({ checkedNames: values })
  return { ok: true }
}

const USERNAME = /^[a-z0-9_]{3,20}$/

/**
 * Claims a username for `uid` (usernames/{name}, server-only to create) and
 * points their public handle at it, releasing their old one. Refuses taken,
 * badly formed or unclean names.
 */
export async function claimUsername(
  db: Firestore,
  uid: string,
  username: string
): Promise<Result> {
  if (!USERNAME.test(username))
    return {
      ok: false,
      status: 400,
      error: "Use 3–20 lowercase letters, numbers and underscores.",
    }
  if (alwaysCleanError(username))
    return {
      ok: false,
      status: 400,
      error: "That username isn't allowed. Please choose another.",
    }
  return db.runTransaction(async (tx) => {
    const claimRef = db.doc(`usernames/${username}`)
    const handleRef = db.doc(`handles/${uid}`)
    const [claim, handle] = await Promise.all([
      tx.get(claimRef),
      tx.get(handleRef),
    ])
    if (claim.exists && claim.get("uid") !== uid)
      return {
        ok: false,
        status: 409,
        error: "That username is taken.",
      } as const
    const old = String(handle.get("username") ?? "")
    if (old && old !== username) {
      const oldRef = db.doc(`usernames/${old}`)
      const oldClaim = await tx.get(oldRef)
      if (oldClaim.get("uid") === uid) tx.delete(oldRef)
    }
    tx.set(claimRef, { uid })
    tx.set(handleRef, { username }, { merge: true })
    return { ok: true } as const
  })
}

/**
 * Rebuilds the user's public directory listing (directory/{uid},
 * server-only to write) from their profile: listed while public and clean,
 * removed while private. Refuses (and unlists) a public profile whose
 * username, bio, tags or links contain explicit words or slurs.
 */
export async function syncDirectoryEntry(
  db: Firestore,
  uid: string
): Promise<Result> {
  const [profile, status] = await Promise.all([
    db.doc(`users/${uid}`).get(),
    db.doc(`accountStatus/${uid}`).get(),
  ])
  const ref = db.doc(`directory/${uid}`)
  const data = profile.data()
  // Teen accounts stay out unless they opt in (Phase 8 sets this).
  const hidden =
    !data ||
    data.visibility !== "public" ||
    status.get("suspended") === true ||
    // Reported profiles stay out until a moderator approves them.
    status.get("directoryHold") === true ||
    (data.ageBand === "13-17" && data.directoryOptIn !== true)
  if (hidden) {
    await ref.delete()
    return { ok: true }
  }
  const username = String(data.username ?? "")
  const bio = String(data.bio ?? "")
  const tags = Array.isArray(data.tags) ? data.tags.map(String) : []
  const links = Array.isArray(data.links) ? data.links.map(String) : []
  const problem = alwaysCleanError(
    [username, bio, ...tags, ...links].join("\n")
  )
  if (problem) {
    await ref.delete()
    return {
      ok: false,
      status: 400,
      error:
        "Your profile can't be public with that bio, tags or links: they contain words that aren't allowed. Edit them, or keep your profile private.",
    }
  }
  const listedName = username ? `@${username}` : String(data.displayName ?? "")
  await ref.set({
    displayName: listedName,
    nameLower: listedName.trim().toLowerCase(),
    username,
    experience: data.experience ?? null,
    // Teens' city is never shown publicly.
    city: data.ageBand === "13-17" ? "" : String(data.city ?? ""),
    links,
    bio,
    tags,
    listed: true,
    // People this user blocked don't see the listing (firestore.rules).
    hiddenFrom: await blockedBy(db, uid),
    updatedAt: FieldValue.serverTimestamp(),
  })
  return { ok: true }
}
