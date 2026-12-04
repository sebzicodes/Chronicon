// Every word list the content filter uses, in one place so they're easy to
// edit. See lib/moderation/filter.ts for how they're matched and
// documentation/moderation.md for what each list does.
//
// Words from the `obscenity` package's English dataset are referred to by
// the dataset's own names (its `originalWord`); anything it doesn't have is
// added here as an extra.

/**
 * Slurs and hate terms. Blocks everything public, usernames included, with
 * no exceptions (moderation status "flagged").
 */
export const SLUR_DATASET_WORDS = [
  "abeed",
  "abo",
  "africoon",
  "arabush",
  "boonga",
  "chingchong",
  "chink",
  "dyke",
  "fag",
  "kike",
  "negro",
  "nigger",
  "retard",
  "spastic",
  "tranny",
] as const

/** Extra slurs (whole words, obfuscation-aware). */
export const SLUR_EXTRA: string[] = []

/**
 * Explicit terms that can only mean one thing. A match means the content
 * can't be Public (status "restricted"); it can still be Private or Link.
 */
export const EXPLICIT_DATASET_WORDS = [
  "anal",
  "bestiality",
  "blowjob",
  "buttplug",
  "cum",
  "cunt",
  "deepthroat",
  "dildo",
  "doggystyle",
  "double penetration",
  "ejaculate",
  "felch",
  "fellatio",
  "finger bang",
  "fisting",
  "fuck",
  "gangbang",
  "handjob",
  "hentai",
  "incest",
  "jerk off",
  "jizz",
  "lubejob",
  "masturbate",
  "orgasm",
  "orgy",
  "penis",
  "porn",
  "rape",
  "semen",
  "slut",
  "twat",
  "vagina",
  "whore",
] as const

/**
 * Extra explicit words, matched as the start of a word (so "vibrators" and
 * "pornographic" count too), obfuscation-aware.
 */
export const EXPLICIT_EXTRA = [
  "vibrator",
  "cocksucker",
  "cockring",
  "clitoris",
  "clit",
  "nsfw",
  "xxx",
]

/**
 * Words that are explicit only as a whole word: "cock" and "cocks" (also
 * written c0ck, c o c k, C.O.C.K, cock-shaped), but not inside longer words
 * like cockatrice, cockpit, peacock, Hancock, cocktail or cockroach.
 */
export const EXPLICIT_WHOLE_WORDS = ["cock", "cocks"]

/**
 * Words with innocent meanings. A match doesn't block anything: the content
 * still goes public, tagged "watch" in the admin console for a glance.
 * Dataset words first, then extras (both matched as whole words).
 */
export const WATCH_DATASET_WORDS = [
  "anus",
  "arse",
  "ass",
  "bastard",
  "bitch",
  "bollocks",
  "boob",
  "cuck",
  "dick",
  "hooker",
  "piss",
  "prick",
  "pussy",
  "scat",
  "sex",
  "shit",
  "tit",
  "turd",
  "wank",
] as const

export const WATCH_EXTRA = [
  "dick",
  "balls",
  "shaft",
  "wood",
  "member",
  "nude",
  "naked",
  "erection",
  "boner",
]

/**
 * Words that contain a bad word but are fine (fantasy, sci-fi, places,
 * everyday words). Never matched by any list. Add to this as false positives
 * show up.
 */
export const ALLOWLIST = [
  "cockatrice",
  "cockatrices",
  "cockpit",
  "peacock",
  "hancock",
  "cocktail",
  "cockroach",
  "dickens",
  "scunthorpe",
  "assassin",
  "sussex",
  "essex",
  "middlesex",
  "shiitake",
  "therapist",
  "analysis",
  "analyst",
  "titan",
  "titanium",
  "hoe",
]
