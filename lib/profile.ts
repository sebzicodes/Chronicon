import type { User } from "firebase/auth"
import {
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  writeBatch,
  type Timestamp,
} from "firebase/firestore"

import { db } from "@/lib/firebase"

/**
 * Who can find a profile. Private: nobody can search for you (people can
 * still add you from a dungeon you share). Public: your name, bio and tags
 * are listed in the `directory` collection, so anyone signed in can search
 * for you. Missing = private.
 */
export type ProfileVisibility = "private" | "public"

export const PROFILE_VISIBILITIES: {
  id: ProfileVisibility
  label: string
  description: string
}[] = [
  {
    id: "private",
    label: "Private",
    description:
      "No one can search for you. Friends can still reach you once you've connected.",
  },
  {
    id: "public",
    label: "Public",
    description:
      "You show up in the Players list and search, with your bio, tags, city and experience. You can browse other public players too.",
  },
]

export function readProfileVisibility(value: unknown): ProfileVisibility {
  return value === "public" ? "public" : "private"
}

/** How much D&D someone has played. Asked at sign up, shown on profiles. */
export type Experience = "new" | "beginner" | "experienced" | "veteran"

export const EXPERIENCE_LEVELS: {
  id: Experience
  label: string
  description: string
}[] = [
  {
    id: "new",
    label: "New to D&D",
    description: "Never played, or just about to roll for the first time.",
  },
  {
    id: "beginner",
    label: "Beginner",
    description: "A few sessions in and still learning the ropes.",
  },
  {
    id: "experienced",
    label: "Experienced",
    description: "A campaign or two under your belt.",
  },
  {
    id: "veteran",
    label: "Veteran",
    description: "Years at the table, as a player, a DM or both.",
  },
]

export function readExperience(value: unknown): Experience | null {
  return EXPERIENCE_LEVELS.some((level) => level.id === value)
    ? (value as Experience)
    : null
}

export function experienceLabel(value: Experience | null) {
  return EXPERIENCE_LEVELS.find((level) => level.id === value)?.label ?? null
}

/** Social platforms a profile can link to. */
export type SocialPlatform =
  "discord" | "instagram" | "x" | "twitch" | "youtube" | "tiktok" | "website"

export const SOCIAL_PLATFORMS: {
  id: SocialPlatform
  label: string
  placeholder: string
  /** Builds a profile URL from a handle; null = not linkable (Discord). */
  url: ((handle: string) => string) | null
}[] = [
  { id: "discord", label: "Discord", placeholder: "username", url: null },
  {
    id: "instagram",
    label: "Instagram",
    placeholder: "@handle",
    url: (h) => `https://instagram.com/${h}`,
  },
  {
    id: "x",
    label: "X",
    placeholder: "@handle",
    url: (h) => `https://x.com/${h}`,
  },
  {
    id: "twitch",
    label: "Twitch",
    placeholder: "channel",
    url: (h) => `https://twitch.tv/${h}`,
  },
  {
    id: "youtube",
    label: "YouTube",
    placeholder: "@channel",
    url: (h) => `https://youtube.com/@${h}`,
  },
  {
    id: "tiktok",
    label: "TikTok",
    placeholder: "@handle",
    url: (h) => `https://tiktok.com/@${h}`,
  },
  {
    id: "website",
    label: "Website",
    placeholder: "https://…",
    url: (h) => (/^https?:\/\//i.test(h) ? h : `https://${h}`),
  },
]

export const LINK_MAX = 100

export type SocialLinks = Partial<Record<SocialPlatform, string>>

/** Trimmed, "@" dropped (except websites), empty ones left out. */
export function cleanLinks(links: SocialLinks): SocialLinks {
  const clean: SocialLinks = {}
  for (const { id } of SOCIAL_PLATFORMS) {
    const raw = links[id]?.trim()
    if (!raw) continue
    clean[id] = (id === "website" ? raw : raw.replace(/^@/, "")).slice(
      0,
      LINK_MAX
    )
  }
  return clean
}

export function readLinks(value: unknown): SocialLinks {
  if (!value || typeof value !== "object") return {}
  const links: SocialLinks = {}
  for (const { id } of SOCIAL_PLATFORMS) {
    const v = (value as Record<string, unknown>)[id]
    if (typeof v === "string" && v) links[id] = v
  }
  return links
}

/** Where a link goes: a URL for linkable platforms, else null. */
export function linkHref(platform: SocialPlatform, handle: string) {
  if (platform !== "website" && /^https?:\/\//i.test(handle)) return handle
  const info = SOCIAL_PLATFORMS.find((p) => p.id === platform)!
  return info.url ? info.url(handle) : null
}

/**
 * A user's profile, stored at `users/{uid}`. Limits are mirrored in
 * firestore.rules; see documentation/firestore-schema.md.
 */
export type Profile = {
  displayName: string
  /** Unique handle, lowercase; claimed in `usernames/{username}`. "" = none yet. */
  username: string
  experience: Experience | null
  city: string
  /** Social handles/URLs, shown on the profile (and publicly if public). */
  links: SocialLinks
  bio: string
  tags: string[]
  visibility: ProfileVisibility
  createdAt: Timestamp | null
}

export const NAME_MAX = 50
export const BIO_MAX = 500
export const TAG_MAX = 30
export const TAGS_MAX = 10
export const USERNAME_MIN = 3
export const USERNAME_MAX = 20
export const CITY_MAX = 60

/** Usernames are typed freely but stored lowercase, without spaces or "@". */
export function normalizeUsername(input: string) {
  return input.trim().replace(/^@/, "").toLowerCase()
}

/** Returns an error message, or null for a well-formed username. */
export function validateUsername(username: string) {
  if (username.length < USERNAME_MIN)
    return `Username must be at least ${USERNAME_MIN} characters.`
  if (username.length > USERNAME_MAX)
    return `Username must be ${USERNAME_MAX} characters or fewer.`
  if (!/^[a-z0-9_]+$/.test(username))
    return "Use only letters, numbers and underscores."
  return null
}

/** True when nobody (other than `uid`) has claimed the username. */
export async function usernameAvailable(username: string, uid: string) {
  const claim = await getDoc(doc(db, "usernames", username))
  return !claim.exists() || claim.data().uid === uid
}

/**
 * How the user appears to everyone else: "@username" once they have one.
 * Real names (nameFor) are only shown back to the user themselves.
 */
export function publicNameFor(
  user: User,
  profile?: Pick<Profile, "displayName" | "username"> | null
) {
  return profile?.username
    ? `@${profile.username}`
    : nameFor(user, profile ?? undefined)
}

/** The user's own name (their own view only): profile name, then Auth name, then email prefix. */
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

/** A public profile as listed in `directory/{uid}` (search results). */
export type DirectoryEntry = {
  uid: string
  displayName: string
  username: string
  experience: Experience | null
  city: string
  links: SocialLinks
  bio: string
  tags: string[]
}

export function readDirectoryEntry(
  uid: string,
  data: Record<string, unknown>
): DirectoryEntry {
  return {
    uid,
    displayName: String(data.displayName ?? ""),
    username: String(data.username ?? ""),
    experience: readExperience(data.experience),
    city: String(data.city ?? ""),
    links: readLinks(data.links),
    bio: String(data.bio ?? ""),
    tags: (data.tags as string[] | undefined) ?? [],
  }
}

/** Lowercased name used for prefix search. */
export function searchKey(name: string) {
  return name.trim().toLowerCase()
}

/**
 * Keeps the user's directory listing in step with their profile: listed
 * while public, removed while private. Call after any profile change.
 */
export async function syncDirectory(
  uid: string,
  profile: Pick<Profile, "displayName" | "bio" | "tags" | "visibility"> &
    Partial<Pick<Profile, "username" | "experience" | "city" | "links">>
) {
  const ref = doc(db, "directory", uid)
  if (profile.visibility !== "public") {
    await deleteDoc(ref)
    return
  }
  // Listed under their @username: real names aren't public.
  const listed = profile.username ? `@${profile.username}` : profile.displayName
  await setDoc(ref, {
    displayName: listed,
    nameLower: searchKey(listed),
    username: profile.username ?? "",
    experience: profile.experience ?? null,
    city: profile.city ?? "",
    links: profile.links ?? {},
    bio: profile.bio,
    tags: profile.tags,
    updatedAt: serverTimestamp(),
  })
}

/**
 * Saves the sign-up details (username, experience, city, privacy) in one
 * batch: claims `usernames/{username}` (and releases the old one when it
 * changed) together with the profile, since firestore.rules only accept a
 * profile username that the same user has claimed. Then updates the
 * directory listing. Throws "That username is taken." if someone has it.
 */
export async function saveProfileDetails(
  uid: string,
  previous: Profile | null,
  next: Pick<
    Profile,
    "displayName" | "username" | "experience" | "city" | "visibility"
  > &
    Partial<Pick<Profile, "bio" | "tags" | "links">>
) {
  const oldUsername = previous?.username ?? ""
  if (
    next.username !== oldUsername &&
    !(await usernameAvailable(next.username, uid))
  ) {
    throw new Error("That username is taken.")
  }

  const batch = writeBatch(db)
  if (next.username !== oldUsername) {
    batch.set(doc(db, "usernames", next.username), { uid })
    if (oldUsername) batch.delete(doc(db, "usernames", oldUsername))
  }
  // The public uid → username lookup (handles/{uid}).
  batch.set(doc(db, "handles", uid), { username: next.username })
  const fields = {
    displayName: next.displayName,
    username: next.username,
    experience: next.experience,
    city: next.city,
    visibility: next.visibility,
    bio: next.bio ?? previous?.bio ?? "",
    tags: next.tags ?? previous?.tags ?? [],
    links: next.links ?? previous?.links ?? {},
  }
  // update, not a merging set: a merge would keep links that were removed
  // (nested maps merge key by key).
  if (previous) batch.update(doc(db, "users", uid), fields)
  else
    batch.set(doc(db, "users", uid), {
      ...fields,
      createdAt: serverTimestamp(),
    })
  try {
    await batch.commit()
  } catch (err) {
    // Claimed between the check and the write.
    if (
      next.username !== oldUsername &&
      !(await usernameAvailable(next.username, uid).catch(() => true))
    ) {
      throw new Error("That username is taken.")
    }
    throw err
  }
  await syncDirectory(uid, fields)
}

/**
 * Accounts that picked a username before `handles` existed: writes their
 * handle and refreshes a public listing so it shows the @username. Called
 * once from the header when the user's own handle is missing.
 */
export async function backfillHandle(
  uid: string,
  profile: Pick<
    Profile,
    | "displayName"
    | "username"
    | "experience"
    | "city"
    | "links"
    | "bio"
    | "tags"
    | "visibility"
  >
) {
  if (!profile.username) return
  await setDoc(doc(db, "handles", uid), { username: profile.username })
  await syncDirectory(uid, profile)
}
