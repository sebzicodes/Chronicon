import type { User } from "firebase/auth"
import type { Timestamp } from "firebase/firestore"

/**
 * A user's profile, stored at `users/{uid}`. Limits are mirrored in
 * firestore.rules; see documentation/firestore-schema.md.
 */
export type Profile = {
  displayName: string
  bio: string
  tags: string[]
  createdAt: Timestamp | null
}

export const NAME_MAX = 50
export const BIO_MAX = 500
export const TAG_MAX = 30
export const TAGS_MAX = 10

/** Name shown in the UI: profile name, then Auth name, then email prefix. */
export function nameFor(user: User, profile?: Pick<Profile, "displayName">) {
  return (
    profile?.displayName ||
    user.displayName ||
    user.email?.split("@")[0] ||
    "Adventurer"
  )
}

/**
 * Up to two initials for the avatar: first letters of the first and last
 * words ("Gabriel Davis" → "GD"), or the first two letters of a single word.
 */
export function initialsFor(name: string) {
  const words = name
    .trim()
    .split(/[\s._-]+/)
    .filter(Boolean)
  if (words.length === 0) return "?"
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[words.length - 1][0]).toUpperCase()
}

/** Split "a, b, c" into trimmed, de-duplicated, non-empty tags. */
export function parseTags(input: string) {
  const seen = new Set<string>()
  const tags: string[] = []
  for (const raw of input.split(",")) {
    const tag = raw.trim()
    const key = tag.toLowerCase()
    if (tag && !seen.has(key)) {
      seen.add(key)
      tags.push(tag)
    }
  }
  return tags
}

/** Returns an error message, or null when the profile is valid. */
export function validateProfile(profile: {
  displayName: string
  bio: string
  tags: string[]
}) {
  if (!profile.displayName.trim()) return "Name can't be empty."
  if (profile.displayName.length > NAME_MAX)
    return `Name must be ${NAME_MAX} characters or fewer.`
  if (profile.bio.length > BIO_MAX)
    return `Bio must be ${BIO_MAX} characters or fewer.`
  if (profile.tags.length > TAGS_MAX) return `Use at most ${TAGS_MAX} tags.`
  if (profile.tags.some((tag) => tag.length > TAG_MAX))
    return `Each tag must be ${TAG_MAX} characters or fewer.`
  return null
}
