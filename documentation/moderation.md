# Content safeguards (moderation)

Goal: Public content stays kid-safe (PG-13); Private and Link content stays
mostly free. Every check is plain code (word lists, rules, limits, counters):
no AI and no third-party moderation services. The owner only reviews what
users report (and, optionally, items tagged "watch").

## Word filter

Code: `lib/moderation/filter.ts`, lists in `lib/moderation/words.ts`, text
extraction in `lib/moderation/extract.ts`. Tests: `npm test`
(`lib/moderation/filter.test.ts`, Node's built-in test runner; Node 24 runs
the TypeScript directly).

Matching is done by the `obscenity` package (leetspeak, spacing like
`d i l d o` / `d.i.l.d.o`, look-alike and accented letters, repeated
letters), on its English dataset split into our categories, plus two rules of
our own:

| List | Effect |
| --- | --- |
| Slurs / hate (`SLUR_*`) | Status `flagged`: nothing public, usernames included. |
| Explicit (`EXPLICIT_*`) | Status `restricted`: can't be Public; Private and Link are fine. |
| Whole-word explicit (`EXPLICIT_WHOLE_WORDS`) | `cock`/`cocks` only as a whole word (also `c0ck`, `c o c k`, `C.O.C.K`, `cock-shaped`), never inside `cockatrice`, `cockpit`, `peacock`, `Hancock`, `cocktail`, `cockroach`. Compounds like `cocksucker` are plain explicit words. |
| Watch (`WATCH_*`) | Innocent meanings (`dick`, `balls`, `shaft`, `wood`, `member`…): allowed, tagged `watch` for a glance in the admin console. |
| Allowlist (`ALLOWLIST`) | Never matched: `cockatrice`, `Scunthorpe`, `assassin`, `shiitake`, `Titan`, `hoe`… Add to it as false positives show up. |

`extractText(kind, doc)` walks the whole document and returns every string
except keys that can't hold user text (ids, enums, flags, timestamps). Hidden
fields count (DM notes, sheet details, map labels): a copy someone else saves
can reveal them.

`alwaysCleanError(text)` is for fields seen publicly whatever the privacy
setting (usernames, names, bios, collective names): explicit words and slurs
are refused outright.
