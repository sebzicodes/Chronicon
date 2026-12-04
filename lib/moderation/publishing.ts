// The "listed" gate (documentation/moderation.md): setting something to
// Public isn't enough to show it publicly. It also has to pass the checks,
// and only the server (POST /api/moderation/publish) can mark it `listed`.
// Shared by the browser, the publish route and the backfill script, so only
// relative imports here.

import type { ContentKind } from "./extract.ts"
import { checkText, publicBlockMessage, verdictOf } from "./filter.ts"

export type Rating = "general" | "mature"

export const RATINGS: { id: Rating; label: string; description: string }[] = [
  {
    id: "general",
    label: "General",
    description: "Fine for everyone (PG-13).",
  },
  {
    id: "mature",
    label: "Mature",
    description:
      "For adults only. Mature content can be Private or shared by Link, but not Public.",
  },
]

export function readRating(value: unknown): Rating {
  return value === "mature" ? "mature" : "general"
}

export type ModerationStatus =
  "unchecked" | "approved" | "restricted" | "flagged" | "removed"

/** Stored on each shareable doc; written only by the server. */
export type Moderation = {
  status: ModerationStatus
  /** Why it isn't listed: matched words, "mature", or a report reason. */
  reasons: string[]
  /** Watch-list words found (allowed, shown in the admin console). */
  watch: string[]
  /** SHA-256 of fingerprintText() when it was checked. */
  contentHash: string
  /** Set by reports / the admin: no relisting until an admin approves. */
  hold?: boolean
}

export function readModeration(value: unknown): Moderation | null {
  if (!value || typeof value !== "object") return null
  const m = value as Record<string, unknown>
  return {
    status: (typeof m.status === "string"
      ? m.status
      : "unchecked") as ModerationStatus,
    reasons: Array.isArray(m.reasons) ? m.reasons.map(String) : [],
    watch: Array.isArray(m.watch) ? m.watch.map(String) : [],
    contentHash: typeof m.contentHash === "string" ? m.contentHash : "",
    hold: m.hold === true,
  }
}

/** Top-level kinds that can be Public, and how each is stored. */
export const PUBLISHABLE: Record<
  Exclude<ContentKind, "dungeon-entry" | "dungeon-notes" | "profile" | "post">,
  { collection: string; ownerField: string; visibilityField: string }
> = {
  dungeons: {
    collection: "dungeons",
    ownerField: "master",
    visibilityField: "visibility",
  },
  characters: {
    collection: "characters",
    ownerField: "owner",
    visibilityField: "visibility",
  },
  npcs: {
    collection: "npcs",
    ownerField: "owner",
    visibilityField: "visibility",
  },
  creatures: {
    collection: "creatures",
    ownerField: "owner",
    visibilityField: "visibility",
  },
  items: {
    collection: "items",
    ownerField: "owner",
    visibilityField: "visibility",
  },
  maps: {
    collection: "maps",
    ownerField: "owner",
    visibilityField: "visibility",
  },
  lore: {
    collection: "lore",
    ownerField: "owner",
    visibilityField: "visibility",
  },
  collectives: {
    collection: "collectives",
    ownerField: "owner",
    visibilityField: "privacy",
  },
}

export type PublishableKind = keyof typeof PUBLISHABLE | "dungeon-entry"

/** A dungeon's own entries that can be shared with people outside it. */
export const DUNGEON_ENTRY_COLLECTIONS = [
  "items",
  "maps",
  "lore",
  "npcs",
  "creatures",
] as const

export type PublishDecision = {
  status: ModerationStatus
  listed: boolean
  reasons: string[]
  watch: string[]
  /** For the owner when it isn't listed; null when it is (or wasn't wanted). */
  message: string | null
}

/**
 * The whole decision for one document, from its text. Pure, so it's tested
 * directly (lib/moderation/publishing.test.ts).
 * - slur/hate words → flagged, never listed
 * - explicit words → restricted (Private and Link are fine)
 * - Mature rating → can't be Public
 * - on hold (reported / admin) → stays unlisted until an admin approves
 * - otherwise approved, listed when it's Public (watch words just tag it)
 */
export function decide({
  text,
  rating,
  wantsPublic,
  hold = false,
  removed = false,
}: {
  text: string
  rating: Rating
  wantsPublic: boolean
  hold?: boolean
  removed?: boolean
}): PublishDecision {
  const result = checkText(text)
  const verdict = verdictOf(result)
  if (removed)
    return {
      status: "removed",
      listed: false,
      reasons: ["removed by a moderator"],
      watch: result.watch,
      message: "A moderator removed this from public view.",
    }
  if (verdict === "flagged" || verdict === "restricted")
    return {
      status: verdict,
      listed: false,
      reasons: verdict === "flagged" ? result.slurs : result.explicit,
      watch: result.watch,
      message: publicBlockMessage(result),
    }
  if (hold)
    return {
      status: "flagged",
      listed: false,
      reasons: ["waiting for a moderator"],
      watch: result.watch,
      message:
        "This was reported and is hidden from public view until a moderator looks at it.",
    }
  if (rating === "mature")
    return {
      status: "restricted",
      listed: false,
      reasons: ["mature"],
      watch: result.watch,
      message:
        "Mature content can't be Public yet. Keep it Private or share it by Link.",
    }
  return {
    status: "approved",
    listed: wantsPublic,
    reasons: [],
    watch: result.watch,
    message: null,
  }
}
