// Pulls every user-facing string out of a stored document, for the content
// filter. Hidden fields count too (DM notes, sheet details, map labels),
// because a copy someone else saves can reveal them. Walks the whole doc,
// so new text fields are covered without updating this file; only keys that
// can't hold user text (ids, enums, flags, timestamps) are skipped.

export type ContentKind =
  | "dungeons"
  | "characters"
  | "npcs"
  | "creatures"
  | "items"
  | "maps"
  | "lore"
  | "collectives"
  /** A dungeon's own entries and DM notes (checked with the dungeon). */
  | "dungeon-entry"
  | "dungeon-notes"
  | "profile"
  | "post"

/** Keys whose values are ids, enums, flags or system data, never user text. */
const SKIP_KEYS = new Set([
  "owner",
  "master",
  "players",
  "members",
  "invited",
  "author",
  "uid",
  "visibility",
  "privacy",
  "rating",
  "listed",
  "moderation",
  "createdAt",
  "updatedAt",
  "revealed",
  "revealedAt",
  "sourceId",
  "characterId",
  "seed",
  "system",
  "world",
  "type",
  "scale",
  "kind",
  "category",
  "rarity",
  "draft",
  "experience",
  "photo",
  "photoURL",
  // A character's portrait (lib/portrait.ts): part ids and colors, no text.
  "portrait",
])

/** Per kind: extra keys to skip (e.g. a profile's city is checked elsewhere). */
const SKIP_BY_KIND: Partial<Record<ContentKind, string[]>> = {
  profile: ["visibility", "city"],
}

function collect(value: unknown, skip: Set<string>, out: string[]) {
  if (typeof value === "string") {
    if (value.trim()) out.push(value)
  } else if (Array.isArray(value)) {
    for (const v of value) collect(v, skip, out)
  } else if (value && typeof value === "object") {
    // Firestore Timestamps, references etc. hold no user text.
    if ("toMillis" in value || "path" in value) return
    // Sorted, so the browser and the server read the same text (and get the
    // same fingerprint) whatever order the SDK returns map keys in.
    for (const key of Object.keys(value).sort()) {
      if (!skip.has(key))
        collect((value as Record<string, unknown>)[key], skip, out)
    }
  }
}

/** Every user-facing string in the doc, one per line. */
export function extractText(kind: ContentKind, doc: Record<string, unknown>) {
  const skip = new Set([...SKIP_KEYS, ...(SKIP_BY_KIND[kind] ?? [])])
  const out: string[] = []
  collect(doc, skip, out)
  return out.join("\n")
}

/**
 * What a publish check covers: the text plus the rating. The publish route
 * stores a SHA-256 of this as `moderation.contentHash`; the browser computes
 * the same to know when its public content needs checking again.
 */
export function fingerprintText(
  kind: ContentKind,
  doc: Record<string, unknown>
) {
  const rating = doc.rating === "mature" ? "mature" : "general"
  return `${extractText(kind, doc)}\n#rating:${rating}`
}
