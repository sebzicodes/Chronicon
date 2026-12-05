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

## The "listed" gate

Setting something to Public isn't enough to show it publicly: it also has to
pass the checks, and only the server can mark it as passed.

**Fields** on every shareable doc (dungeons, characters, NPCs, creatures,
items, maps, lore/backstories, collectives; a dungeon's own items, maps,
lore, NPCs and creatures get `listed` + `moderation` only):

- `rating`: `"general"` (default when missing) or `"mature"`.
- `listed`: only the server sets it to `true`.
- `moderation`: `{ status, reasons, watch, contentHash, hold, checkedAt }`,
  server-only. Status: `unchecked | approved | restricted | flagged |
  removed`. `hold: true` (reports, admin) keeps it unlisted until an admin
  approves, even after edits.

**Rules** (`firestore.rules`: `isPublicListed`, `isShared`, `validRating`,
`moderationCreate`, `moderationUpdate`, `entryModeration`, and the
collectives' `collectiveModeration`):

- Clients can never write `listed: true` or change `moderation`.
- An update that changes any content field must set `listed: false`, so an
  edit can't slip new text into approved public content. Non-content
  fields (visibility/privacy, joining, inviting, reveals, drafts) keep it
  listed.
- Others can read Link docs as before; Public docs only when
  `visibility == "public" && listed == true`. Queries must say so too
  (`where("listed", "==", true)`; "Link or listed Public" uses `or()`).
- Mature + Public is refused outright.

**Writes**: every content edit of a shareable doc sends `listed: false`
(search for it when adding a new edit path).

**Publish route**: `POST /api/moderation/publish { kind, id, makePublic? }`
(`app/api/moderation/publish/route.ts` → `lib/server/publish.ts`). Verifies
the ID token and ownership, loads the doc with firebase-admin (never trusts
text from the browser), checks the account isn't suspended or blocked from
publishing (`accountStatus/{uid}`), rate-limits to 30 an hour per user
(`rateLimits/{uid}_publish`), then `decide()` (`lib/moderation/publishing.ts`):

| Finding | Result |
| --- | --- |
| Slur / hate word | `flagged`, unlisted; the owner sees the word |
| Explicit word | `restricted`: can't be Public, can be Private or Link |
| Mature rating | `restricted` (`reasons: ["mature"]`) |
| On hold / removed | stays unlisted |
| Watch words only | `approved`, listed, `watch` words recorded |
| Clean | `approved`, listed when Public |

It stores `contentHash` (SHA-256 of `fingerprintText()`: the extracted text
plus the rating). Publishing a dungeon also checks its Public entries. DM
notes aren't part of the check: they're master-only and dungeons can't be
copied.

**Who calls it**: `components/publish-watcher.tsx`. `PublishWatcher`
(mounted in the signed-in header) watches the user's own Public docs, and
`useDungeonEntryPublisher` (dungeon lobby, DM only) a dungeon's Public
entries. Any that aren't listed and whose fingerprint differs from the last
check get sent to the route. So picking Public or saving an edit anywhere
gets checked without each form calling the route. Owners see the result
under the privacy control (`PublishStatus` / `ListedStatus` in
`components/visibility.tsx`: "Checking…", "Checked and listed", or why not),
and `PublicWordsWarning` warns in the forms before saving.

**Ratings**: the General / Mature choice sits under the privacy choice
(creation forms and each item's page). Mature content can't be Public until
adult ID verification exists. "Save to my library" copies keep the rating,
always start Private, and go through the check again.

**Backfill**: `node --env-file=.env.local scripts/backfill-moderation.ts
--dry-run` (then without `--dry-run`) runs every existing Public doc through
the same logic. Run it right after deploying the rules, before the new code
goes live.

**Server key**: the routes and scripts use the service account in
`FIREBASE_SERVICE_ACCOUNT`. It needs the **Cloud Datastore User** role
(added 2026-12-04) as well as Firebase Authentication Admin.

**Tests**: `npm test` (decisions, filter) and `npm run test:rules` (rules,
on the emulator with a throwaway `demo-chronicon` project). If an emulator
is already running on port 8080:
`FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 node --test tests/rules/*.test.ts`.

## Always-clean fields

Some text is seen by others whatever the privacy setting, so explicit words
and slurs are refused outright (`alwaysCleanError`), in the forms and again
on the server (`lib/server/clean-fields.ts`):

- **Usernames**: claimed only through `POST /api/profile/username` (format,
  words, availability; it also points `handles/{uid}` at the new name and
  releases the old claim). Clients can't create `usernames/{name}`.
- **Public profiles**: the directory is written only by
  `POST /api/profile/directory`, which rebuilds the listing from
  `users/{uid}` after checking the username, bio, tags and links (and
  unlists the profile if they fail). Clients can only delete their own
  listing. Teen accounts and suspended accounts are left out.
- **Dungeon, character and collective names** (and a collective's
  description): `POST /api/moderation/check-names { kind, id }` stamps
  `checkedNames` (server-only) with the exact text it checked. The rules
  require a matching stamp for dungeon invites (`dungeonName` must be the
  real name), collective invites, invitees opening a collective, and party
  joins (the character's name). `lib/api.ts` `ensureNamesChecked()` is
  called after creating or renaming, before inviting, and inside
  `setPartyCharacter()`.
- Display names (private, shown only to you) are checked in the form.

Backfill: `node --env-file=.env.local scripts/backfill-names.ts --dry-run`
(then without) stamps existing names and rebuilds public listings; it
reports usernames that would fail instead of changing them.

## Reports

A **Report** button (`components/report-button.tsx`) sits on everything
someone else made and others can see: public items, characters/NPCs/
creatures, maps, lore, shared dungeons, collectives and their posts,
profiles and profile pictures, and chat messages (tap one of their messages).
Reasons: sexual, hateful, harassment, spam, a child's safety, other, plus an
optional note.

`POST /api/reports` (`lib/server/reports.ts`, 30 a day per account) stores
`reports/{reporter}_{path with ~}`: one per person per thing (reporting
again updates it). Rules let clients create only their own report and never
read or edit any. When **3 different people** have open reports on a thing,
or **1** says "a child's safety", it's hidden:

| Kind | Hidden by |
| --- | --- |
| Public content / dungeon entry | `listed: false`, `moderation.status: "flagged"`, `hold: true` (edits can't relist it) |
| Profile | Removed from the directory, `accountStatus/{uid}.directoryHold` |
| Profile picture | Taken off `handles/{uid}` (kept in `heldContent`), `accountStatus.photoHold` blocks a new one |
| Collective post / chat message | Moved to `heldContent/{path}` |

There's no image scanning: reports are the safety net for profile pictures
(the only uploads). A child's-safety report also alerts the moderator
(`notifyModerators`).

## Blocking

`POST /api/blocks { uid, block }` (`lib/server/blocks.ts`) writes
`blocks/{blocker}_{blocked}` (server-only), ends their friendship, and adds
them to the blocker's directory listing's `hiddenFrom`. The rules then
refuse, in either direction: inbox messages, friend requests and invites,
new chats and chat messages. The blocked person can't open the blocker's
listing (`get` on `directory`). Directory **lists** can't be filtered per
reader by rules, so the Players list and search skip listings whose
`hiddenFrom` includes you. Block / Unblock is on profiles and in chats;
Settings lists everyone you've blocked.

## Alerts

`lib/server/notify.ts` `notifyModerators(text)`: a note in each admin's
Chronicon inbox, plus a Discord message once `DISCORD_WEBHOOK_URL` is set in
Vercel (Discord: Server Settings → Integrations → Webhooks → New Webhook →
Copy Webhook URL). Sent for child's-safety reports.

## Admin console

`/admin/moderation` (Settings → Admin → Moderation), gated by the
`admin: true` custom claim on the server (`requireAdmin` in
`lib/server/route-auth.ts`) and in the page. Set it with
`node --env-file=.env.local scripts/set-admin-claim.ts <uid>` (`--remove`
to take it away), then sign out and back in. Set on the three accounts in
`lib/admins.ts` on 2026-12-04.

- **Queue**: everything with open reports plus content the word filter
  flagged (slurs), a child's safety first, then most reporters. Shows the
  text (or the held profile picture, blurred until hovered), who made it,
  report reasons and notes, and its current state.
- **Watch**: listed things with watch-list words (`moderation.watched`),
  low priority.
- **Audit log**: every action with who, what, when and why (`auditLog`).

Actions (`lib/server/moderation-admin.ts` `runAdminAction`):

| Action | Effect |
| --- | --- |
| Approve | Relists content (clears the hold), restores held posts/messages/photos, puts a profile back in the directory; resolves its reports |
| Keep unlisted | Resolves the reports; it stays hidden and held |
| Remove | Content: status `removed` (never relisted). Posts/messages/photos: gone. The owner gets a message and a **strike** |
| Warn user | A message in their inbox |
| Suspend user | `accountStatus.suspended`: they can sign in, but can't publish, message, invite, friend-request or post (rules + publish route); out of the directory |
| Child abuse material | See below |

**Strikes**: 3 (`accountStatus.strikes`) and the account can't publish.

## Child sexual abuse material (CSAM)

US law (18 U.S.C. § 2258A) requires reporting apparent CSAM to NCMEC's
CyberTipline. Don't just delete it.

1. In the queue, press **Child abuse material** on the item. This copies
   the item (held and live versions) into `evidence/{path}`
   (`preserve: true`, server-only, never deleted by the app), removes it
   from view, suspends the account and logs the action.
2. **Don't download, screenshot, copy or forward it**, and don't show it to
   anyone. Look only as much as you need to decide.
3. Report it at **report.cybertip.org** (or 1-800-843-5678) within 24 hours
   if you can. Include the account's user id and email (Firebase console →
   Authentication), the date and time, the item's path, and what kind of
   content it is. NCMEC will tell you what else they need.
4. Keep the evidence for **at least one year** (the legal minimum for
   preservation) and don't delete the account until NCMEC or law
   enforcement says you can. Note the CyberTipline report number in the
   audit log's "why" (run another action, e.g. Keep unlisted, with the
   number).
5. If law enforcement asks for the evidence, it's in Firestore at
   `evidence/` (Firebase console). Don't hand it to anyone else.

## Teen protections

Chronicon is **13+** (US COPPA). `/welcome` asks for a date of birth once
(accounts made before it existed are sent back to answer it). Only the band
is stored (`users/{uid}.ageBand`: `13-17` or `18+`, `lib/age.ts`), never
the date, and it can't be changed afterwards (rules). Under 13: any profile
data is deleted (`deleteAccountData`), the sign-in is deleted, nothing is
kept, and sign-up shows "Chronicon is for ages 13 and up" on that device
from then on (`localStorage chronicon.underage`, `components/underage.tsx`).

For **13–17** accounts:

- City is never shown publicly (the directory listing leaves it out).
- Out of the Players list and search unless they switch on "Show me in the
  Players list" (`directoryOptIn`) on their profile (and are public).
- Only friends can message or invite them (friend requests are fine),
  unless they switch on "Let anyone message or invite me" (`openMessages`).
  Enforced in the inbox rules (`friendsOnly`, `areFriendsWith`).
- Mature content is never shown to them, even by Link (`isShared` checks
  `isTeen`), and they can't join a Mature dungeon.

## Limits

Per account:

| What | Limit | Where it's counted |
| --- | --- | --- |
| Publish checks | 30 an hour | publish route (`rateLimits/{uid}_publish`) |
| New public things (first listing only; re-checks after edits don't count) | 20 a day | publish route (`rateLimits/{uid}_new-public`, `moderation.firstListedAt`). Over it, nothing is written and the watcher tries again on a later visit |
| Reports | 30 a day | reports route |
| Friend requests | 50 a day | rules: the request's batch bumps `dailyCounts/{uid}_friend-requests` (`lib/daily-limits.ts`) |
| Messages to people who aren't friends | 20 a day | rules: `dailyCounts/{uid}_stranger-messages`, same batch as the inbox message |

Rule-checked counters (`validCount`, `countedToday` in `firestore.rules`)
may only go up by one inside a 24-hour window from `windowStart`, or
restart at 1 once the window's over; they can't be reset early.

**App Check (reCAPTCHA v3)**: built but off. To turn it on:

1. Google reCAPTCHA admin console → create a **v3** key for the site's
   domains → copy the site key.
2. Firebase console → App Check → register the web app with reCAPTCHA v3
   and that key (paste the secret key there).
3. Vercel env: `NEXT_PUBLIC_RECAPTCHA_SITE_KEY=<site key>`, redeploy, and
   check sign in, publishing and reporting still work.
4. Then `APP_CHECK_ENFORCE=1` (Vercel env): our routes (publish, reports,
   blocks, profile, check-names) refuse requests without a valid token.
   For sign-up itself, turn on enforcement for **Authentication** in
   Firebase console → App Check.

Email verification and two-factor stay required: they already make
throwaway accounts expensive.
