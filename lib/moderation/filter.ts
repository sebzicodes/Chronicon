// The content filter: plain word lists and rules (lib/moderation/words.ts),
// no AI or outside services. The same code runs in the browser (instant
// warnings) and on the server (the publish route, which is what counts).
// See documentation/moderation.md.
//
// Matching uses the `obscenity` package (handles leetspeak, spacing tricks
// like "d i l d o", look-alike characters and repeated letters) plus two
// rules of our own: whole-word "cock"/"cocks", and whole-word watch words.

import {
  DataSet,
  RegExpMatcher,
  englishDataset,
  englishRecommendedTransformers,
  parseRawPattern,
} from "obscenity"

import {
  ALLOWLIST,
  EXPLICIT_DATASET_WORDS,
  EXPLICIT_EXTRA,
  EXPLICIT_WHOLE_WORDS,
  SLUR_DATASET_WORDS,
  SLUR_EXTRA,
  WATCH_DATASET_WORDS,
  WATCH_EXTRA,
} from "./words.ts"

type Meta = { originalWord: string }

/** The package's phrases for these words, plus extra start-of-word ones. */
function buildMatcher(datasetWords: readonly string[], extra: string[]) {
  const data = new DataSet<Meta>()
    .addAll(englishDataset as unknown as DataSet<Meta>)
    .removePhrasesIf(
      (p) => !datasetWords.includes(p.metadata?.originalWord ?? "")
    )
  for (const word of extra) {
    data.addPhrase((p) =>
      p
        .setMetadata({ originalWord: word })
        .addPattern(parseRawPattern(`|${word}`))
    )
  }
  const built = data.build()
  return {
    data,
    matcher: new RegExpMatcher({
      ...built,
      whitelistedTerms: [...(built.whitelistedTerms ?? []), ...ALLOWLIST],
      ...englishRecommendedTransformers,
    }),
  }
}

let matchers: ReturnType<typeof buildAll> | null = null
function buildAll() {
  return {
    slur: buildMatcher(SLUR_DATASET_WORDS, SLUR_EXTRA),
    explicit: buildMatcher(EXPLICIT_DATASET_WORDS, EXPLICIT_EXTRA),
    watch: buildMatcher(WATCH_DATASET_WORDS, []),
  }
}

const LEET: Record<string, string> = {
  "0": "o",
  "1": "i",
  "3": "e",
  "4": "a",
  "5": "s",
  "7": "t",
  "8": "b",
  "@": "a",
  $: "s",
  "!": "i",
}

/** Lowercase, accents stripped. */
function plain(text: string) {
  return text.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase()
}

/**
 * For whole-word rules: plain text with leetspeak decoded and single
 * letters spelled out with separators joined up ("c o c k", "C.O.C.K",
 * "c-o-c-k" → "cock").
 */
export function normalizeWords(text: string) {
  return joinSpelled(plain(text).replace(/[0134578@$!]/g, (c) => LEET[c] ?? c))
}

/** "d i l d o", "d.i.l.d.o" → "dildo" (runs of 3+ single characters). */
function joinSpelled(text: string) {
  return text.replace(
    /(?<![a-z0-9@$!])[a-z0-9@$!](?:[\s._*+\-]+[a-z0-9@$!](?![a-z0-9@$!])){2,}/g,
    (m) => m.replace(/[\s._*+\-]/g, "")
  )
}

function wholeWord(word: string) {
  return new RegExp(`(?<![a-z])${word}(?![a-z])`)
}

const EXPLICIT_WHOLE = EXPLICIT_WHOLE_WORDS.map((w) => ({
  word: w,
  re: wholeWord(w),
}))
const WATCH_WHOLE = WATCH_EXTRA.map((w) => ({ word: w, re: wholeWord(w) }))

function matchedWords(
  m: { data: DataSet<Meta>; matcher: RegExpMatcher },
  text: string
) {
  return m.matcher
    .getAllMatches(text, true)
    .map(
      (match) =>
        m.data.getPayloadWithPhraseMetadata(match).phraseMetadata
          ?.originalWord ?? "?"
    )
}

export type FilterResult = {
  /** Slurs and hate terms: blocks everything public. */
  slurs: string[]
  /** Explicit terms: can't be Public (Private and Link are fine). */
  explicit: string[]
  /** Innocent-meaning words: allowed, tagged "watch" for the admin. */
  watch: string[]
}

export type FilterVerdict = "flagged" | "restricted" | "watch" | "clean"

function unique(words: string[]) {
  return [...new Set(words)]
}

/** Runs every list over the text. */
export function checkText(text: string): FilterResult {
  matchers ??= buildAll()
  const m = matchers
  const source = plain(text)
  const joined = joinSpelled(source)
  const words = normalizeWords(text)
  // Both as written and with spelled-out letters joined up.
  const both = (which: keyof typeof m) => [
    ...matchedWords(m[which], source),
    ...(joined === source ? [] : matchedWords(m[which], joined)),
  ]
  return {
    slurs: unique(both("slur")),
    explicit: unique([
      ...both("explicit"),
      ...EXPLICIT_WHOLE.filter((w) => w.re.test(words)).map(() => "cock"),
    ]),
    watch: unique([
      ...both("watch"),
      ...WATCH_WHOLE.filter((w) => w.re.test(words)).map((w) => w.word),
    ]),
  }
}

/** The strongest outcome of a check. */
export function verdictOf(result: FilterResult): FilterVerdict {
  if (result.slurs.length) return "flagged"
  if (result.explicit.length) return "restricted"
  if (result.watch.length) return "watch"
  return "clean"
}

/** One-line explanation for the owner, or null when it can go public. */
export function publicBlockMessage(result: FilterResult) {
  if (result.slurs.length)
    return `This can't be Public: it contains hateful language (${result.slurs.join(", ")}).`
  if (result.explicit.length)
    return `This can't be Public because it contains restricted words (${result.explicit.join(", ")}). You can keep it Private or share it by Link.`
  return null
}

/**
 * For fields that are seen publicly whatever the privacy setting (usernames,
 * names, bios, collective names): null when fine, else why it's refused.
 */
export function alwaysCleanError(text: string) {
  const result = checkText(text)
  if (result.slurs.length || result.explicit.length)
    return "That contains words that aren't allowed here. Please choose something else."
  return null
}
