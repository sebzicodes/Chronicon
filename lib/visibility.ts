// Privacy setting for everything a person creates (dungeons and their
// stories, items, NPCs, creatures, characters). Stored as `visibility`;
// missing means "private" (content made before the setting existed).
// Enforced in firestore.rules; see documentation/firestore-schema.md.
//
// - private: only the creator (plus, for a dungeon and its content, the
//   people who can already see that dungeon: its players).
// - link:    anyone signed in who has the link can view it. Firestore
//   allows reading the single doc, but it never shows up in a query.
// - public:  anyone signed in can view it, and it can be listed by queries
//   (for discovery/search later).

export type Visibility = "private" | "link" | "public"

export const VISIBILITIES: {
  id: Visibility
  label: string
  description: string
}[] = [
  {
    id: "private",
    label: "Private",
    description: "Only you can see it.",
  },
  {
    id: "link",
    label: "Link",
    description: "Anyone with the link can view it. It isn't listed anywhere.",
  },
  {
    id: "public",
    label: "Public",
    description:
      "Anyone can view it, and it's listed in Browse for everyone to find.",
  },
]

export function isVisibility(value: unknown): value is Visibility {
  return VISIBILITIES.some((v) => v.id === value)
}

/** Reads a stored value; anything missing or unknown is private. */
export function readVisibility(value: unknown): Visibility {
  return isVisibility(value) ? value : "private"
}

export function visibilityLabel(value: unknown) {
  return VISIBILITIES.find((v) => v.id === readVisibility(value))!.label
}
