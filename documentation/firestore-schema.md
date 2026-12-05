# Firestore Schema

The data model for what's actually stored in Firestore, collection by collection. Update this file in the same pass any time a collection's fields or access rules change — `firestore.rules` and this file should never drift apart.

**Deploying rules:** `npx firebase-tools deploy --only firestore:rules` (config in `firebase.json` / `.firebaserc`, project `chronicon-1cccd`; run `npx firebase-tools login` once first). Or paste `firestore.rules` into the Firebase console: **Build → Firestore Database → Rules tab → Publish.**

## Privacy (`visibility`)

Everything people create has a `visibility` field: dungeons, dungeon items, dungeon NPC/creature copies, and library characters/NPCs/creatures/items/lore/backstories. Values and helpers are in `lib/visibility.ts`; UI in `components/visibility.tsx` (`VisibilityPicker` in creation forms, `VisibilityControl` with a Copy link button on owners' pages, `VisibilityTag` in lists). **Missing = `private`** (content made before the setting existed).

| Value | Who can read it | In queries? |
|---|---|---|
| `private` (default) | The creator only. Dungeons: also their players. | Creator only |
| `link` | Anyone signed in who has the URL (`get` of the single doc) | No |
| `public` | Anyone signed in | Yes (`list`), for discovery/search later |

**Revealing** (`lib/reveal.ts`) is separate from privacy: dungeon items, lore/backstories, NPCs, creatures and maps carry `revealed` (bool) and `revealedAt` (timestamp), written only by the master (Reveal / Hide in the lobby). The dungeon's **players** can read revealed entries, and query them with `where("revealed", "==", true)`.

Dungeon content (items, NPCs, creatures) is also readable by non-masters if it's `link`/`public` **and** the reader can see the dungeon (master, player, or the dungeon itself is shared). Non-masters load it with `where("visibility", "in", ["link", "public"])` (`components/dungeon-shared-content.tsx`); the `where` is required for the rules to allow the query. Player characters in a dungeon's `party` are visible to that dungeon's members regardless (joining shares your character with the table). Profiles aren't content and stay owner-only.

## `users`

One profile per user, doc id = their `uid`. Created at sign up (`app/start/page.tsx`) and edited on `/profile`. Types, limits and helpers live in `lib/profile.ts`; `hooks/use-profile.ts` reads it live (the avatar in the header uses it too, so a name change shows everywhere at once).

| Field | Type | Notes |
|---|---|---|
| `displayName` | `string` | Required, 1–50 chars. Also copied to the Firebase Auth `displayName`. Source of the avatar initials. |
| `username` | `string` | Unique handle, lowercase `[a-z0-9_]`, 3–20 chars. Must be claimed by this user in `usernames/{username}` (rules check it with `getAfter`), so it's written in one batch with the claim by `saveProfileDetails()` in `lib/profile.ts`. Missing/empty = not chosen yet: the dashboard sends the user to `/welcome`. |
| `experience` | `string \| null` | D&D experience: `new`, `beginner`, `experienced`, `veteran` (`EXPERIENCE_LEVELS`). |
| `city` | `string` | Free text, 0–60 chars. Optional. |
| `links` | `string[]` | Profile links: up to 10 URLs, any site (Edit profile → Add link). `lib/links.ts` recognises the site from the address for the icon and account name (instagram.com/gabe → Instagram, @gabe; unknown sites show their domain). Older profiles stored a platform → handle map; `readLinks` turns those into URLs, and rules accept either. Saved with an update (not a merge). Copied to `directory`. |
| `bio` | `string` | 0–500 chars. |
| `tags` | `string[]` | Up to 10, each ≤30 chars (per-tag length checked client-side only). Entered comma-separated, de-duplicated case-insensitively. |
| `visibility` | `string` | Profile privacy: `private` (default, also when missing) or `public`. Set on `/profile` (Profile privacy card). Public = searchable, via `directory` below. |
| `createdAt` | `Timestamp` | `serverTimestamp()` on create; can't change on update. |

Sign up (`/start`) goes to `/welcome` before the dashboard, which asks for username, experience, city and profile privacy. Older accounts may have no doc until they first save their profile; the UI falls back to the Auth name, then the email prefix.

**Access:** owner only (read/create/update/delete); rules reject unknown keys.

## `recovery` and `supportRequests` (2FA recovery)

`recovery/{uid}`: backup-code hashes (`salt`, `hashes`, `createdAt`; the server adds `attempts` / `lockUntil`). Owner reads and replaces the set; redeeming is server-only (`app/api/recover`). `supportRequests/{uid}`: "Can't get in?" requests (`uid`, `email`, `message`, `status` open/approved/dismissed, `createdAt`, `resolvedAt`), **server-only** (no client rules, so denied by default), read and resolved by admins through `app/api/admin/support`. See `documentation/two-factor.md`.

## `handles`

Public lookup from uid to username and profile picture (`handles/{uid}`: `username`, optional `photo`), so everyone appears to others as **@username** across the app (`components/person.tsx` `PersonName` / `PersonAvatar`, `hooks/use-handle.ts`, one shared live listener per uid). Real names (`users.displayName`) are only shown to the user themselves. Names stored alongside other data (friendship `names`, chat `names`, inbox `fromName`, collective `memberNames`, post `fromName`, party `playerName`…) are only a fallback for accounts without a username; new writes store `@username` (`publicNameFor`). Written in the same batch as the username claim (`saveProfileDetails`); accounts from before it existed get theirs written by the header on their next visit (`backfillHandle`, which also re-lists a public profile under its @username).

`photo` is the profile picture: cropped to a square and shrunk to a 256×256 JPEG in the browser (`lib/profile-photo.ts`), stored as a data URL (≤150,000 characters, `data:image/jpeg;base64,…` only). Kept here, not in Firebase Storage (which needs the paid Blaze plan), so it loads with the @username wherever someone appears (`PersonAvatar`, `usePhoto`).

**Access:** anyone signed in reads; you write only your own, and only the username your `users` doc holds (`getAfter`) and a valid photo.

## `usernames`

One doc per claimed username, doc id = the username, field `uid` (the owner). Lets the app check availability and keeps usernames unique.

**Access:** any signed-in user reads (availability check). Create only with your own `uid`, a valid name, and only in the same batch that sets that name on your profile (`getAfter(users/{uid}).username == name`), so nobody can hoard names. A taken name can't be overwritten (set on an existing doc is an update, which is denied). The owner deletes it when changing username.

## `users/{uid}/inbox`

Each account's inbox (`lib/inbox.ts`, `/inbox`, unread badge on the envelope in the header). Fields: `type` (`message` / `friend-request` / `dungeon-invite`), `fromUid`, `fromName` (≤50), `text` (≤1000), `dungeonId` + `dungeonName` (invites only), `read` (bool), `createdAt`.

**Access:** anyone signed in can create one in anyone's inbox, but `fromUid` must be their own uid and `read` must start false; a `dungeon-invite` must come from that dungeon's master. Only the owner reads, deletes, and updates (`read` only).

## `friendships`

One doc per pair of accounts (`lib/friends.ts`), id = the two uids sorted and joined with `_`. Fields: `members` (the two uids, sorted), `names` (uid → display name at request time), `requester`, `status` (`pending` / `accepted`), `createdAt`. A request creates it pending and drops a `friend-request` in the other inbox; the other member accepts (status → accepted, the only update allowed) or declines (delete). Either member can delete (unfriend). Listed with `where("members", "array-contains", uid)`.

## `collectives`

Groups with their own page (`lib/collectives.ts`, `/collectives`). Fields: `name` (1–60), `description` (≤1000), `owner` (uid), `members` (uids; the Party, owner included), `memberNames` (uid → name), `invited` (uids invited by a member: they can open it and join even when private), `privacy` (`private` default: members only, join by invite; `public`: anyone signed in can see it and find it under Discover), `createdAt`.

**Profiles** (`useProfileCollectives`) show someone's public collectives (`where("members", "array-contains", uid)` + `where("privacy", "==", "public")`, which needs the composite index in `firestore.indexes.json`) plus your own collectives that include them (Mutual).

**Access:** members read; public ones anyone signed in reads and lists (Discover queries `where("privacy", "==", "public")`); anyone creates one with themselves as owner and only member; the owner edits name/description/privacy, removes members and deletes. Party changes are each their own rule: **join** (add exactly yourself; public, or you're in `invited`, which drops you from it), **invite** (any member adds to `invited`), **leave** (remove exactly yourself; not the owner). A `collective-invite` inbox message (`collectiveId`, `collectiveName`) must come from a member. Listed with `where("members", "array-contains", uid)`.

## `collectives/{id}/posts`

A collective's feed (`components/collective-feed.tsx`): `from` (uid), `fromName` (≤50), `text` (1–2000), `createdAt`. Members post; members read, or anyone when the collective is public; the author or the owner deletes. Read newest first (`orderBy("createdAt", "desc")`, 50).

## `collectives/{id}/dungeons`

Dungeons a collective plays, doc id = the dungeon's id. A **summary** written by that dungeon's DM (`shareDungeonWithCollective`), since the dungeon and its party are private to its table: `name`, `world`, `system`, `master`, `masterName`, `party` (≤50 of `{uid, playerName, character}`, from the dungeon's `party` docs), `waiting` (players without a character yet), `updatedAt`. The DM's summaries refresh each time they open the collective page.

**Access:** read like the feed (members, or anyone if public). Only the dungeon's master, while a member of the collective, creates/updates it; the DM or the collective's owner deletes it.

## `chats`

One conversation per pair of friends (`lib/chat.ts`), doc id = the two uids sorted and joined with `_` (same as the friendship). Fields: `members` (the two uids, sorted), `names` (uid → name), `lastText` (≤200, for the list), `lastFrom`, `updatedAt`, `lastReadAt` (uid → timestamp; unread = the other person wrote after it). Messages in `chats/{id}/messages`: `from`, `text` (1–2000), `createdAt`; sent in one batch with the chat doc update.

**Access:** only the two members read. Writing needs an **accepted** friendship (`friendships/{same id}`); marking read (`lastReadAt` only) is always allowed. Messages are signed with the sender's uid and can't be edited. Either member can delete the conversation (messages first). Listed with `where("members", "array-contains", uid)`, sorted client-side.

## `directory`

The searchable copy of **public** profiles, doc id = `uid`: `displayName` (the **@username**, not the real name, once they have one), `nameLower` (lowercased name, must equal `displayName.lower()` in rules), `username`, `experience`, `city`, `links`, `bio`, `tags`, `updatedAt`. Written by `syncDirectory()` in `lib/profile.ts` whenever the profile or its privacy changes: set while public, deleted while private. Search on the Friends page (`components/user-search.tsx`) runs two prefix range queries, on `nameLower` and on `username`, and merges them (single-field indexes only). The Players list (`components/player-directory.tsx`) reads the first 200 listings ordered by `nameLower` and filters by city (case-insensitive) and experience client-side; the page only shows it to users whose own profile is public (a UI rule, not enforced in `firestore.rules`, since listings are readable by anyone signed in anyway).

**Access:** any signed-in user reads; each user writes/deletes only their own listing.

## `maps`

The Maps library (`lib/maps.ts`, `lib/map-actions.ts`, `/libraries/maps`). Fields: `owner`, `name` (1–100), `world` (a world type), `scale` (`city` / `region` / `world` / `system` / `galaxy`, and only the ones the world allows: `scaleFitsWorld` in rules), `description` (≤2000), `seed` (number; the picture is drawn from it), `markers` (≤40 of `{name, x, y, kind, note?}`, x/y 0–100), `visibility`, `sourceId` (where it was copied from), `createdAt`. See `documentation/maps.md`.

**Access:** like the Items library: owner reads/writes; link/public readable by anyone signed in; only public ones listable (Import from public queries `visibility == "public"` and `world`).

## `dungeons/{id}/maps`

A dungeon's maps: the same fields minus `owner`. The world must equal the dungeon's `type`. Master reads/writes all; anyone who can see the dungeon reads link/public ones (players' Maps section). Deleted with the dungeon (`DUNGEON_SUBCOLLECTIONS`).

## Deleting an account

Profile → Delete account (`components/delete-account.tsx`): after "Are you sure?", the user re-enters their password and authenticator code (Firebase only deletes a sign-in after a fresh sign in), then `deleteAccountData()` (`lib/delete-account.ts`) deletes, as that user: profile, username claim, directory listing, handle and photo, backup codes, inbox, friendships, chats (messages first), collectives they own (with posts and dungeon summaries; in others they leave and their posts/summaries go), library (characters, NPCs, creatures, items, lore, maps), their character in dungeons they play (and they leave: `dungeons` allows a player to remove exactly themselves from `players`), and every dungeon they run. Then the sign-in itself. Support requests (server-only) are left for admins.

## `dungeons`

Created by the full-screen multi-step wizard at `/dungeons/new` (`components/create-dungeon-wizard.tsx`, reached from the dashboard's "Create dungeon" button). Steps, in order: name → type → rule system → world story → items → equipment → technology/magic → sharing. Option ids/labels live in `lib/dungeon-options.ts` and `lib/systems.ts`.

| Field | Type | Notes |
|---|---|---|
| `name` | `string` | 1–100 chars (enforced in rules on create and master update). |
| `type` | `string` | One of `medieval`, `post-apocalyptic`, `modern-day`, `future-civ`, `type-2-civ` (enforced on create). "Create new" is shown but disabled. |
| `system` | `string` | Rule system: `strict` or `creative` (see `documentation/game-systems.md`). Required on create. Can't change once set; dungeons made before systems existed have none and the master may set it **once**. "Create your own system" is shown but disabled. |
| `playerIntro` | `string` | "What the players know": the story so far from the players' side. The only story players see. Optional. |
| `equipment` | `string` | Free text, optional. Players see it ("What you have"). |
| `worldStory`, `powerSystem` | `string` | **Legacy only.** The DM's world story and magic/technology now live in `dungeons/{id}/dm/notes` (below), where players can't read them. Old dungeons still have them here until the master opens the lobby, which moves them and deletes these fields. |
| `master` | `string` | Creator's `uid`. Must match the signed-in user on create; can never change. |
| `players` | `string[]` | uids of players who joined via the invite link. Must be `[]` on create. |
| `visibility` | `string` | `private` / `link` / `public` (see Privacy). Set on the wizard's final Sharing step; the master changes it from the dashboard header. |
| `createdAt` | `Timestamp` | `serverTimestamp()`. Used to order the dashboard list. |
| `draft` | `boolean` | Optional. `true` on a dungeon created from a template (`lib/create-from-template.ts`) until it's saved; see Template previews below. |
| `template` | `string` | Optional. The template id (`{system}-{world}`) a dungeon was created from. |

**Template previews (`lib/dungeon-draft.ts`):** picking a template creates the full dungeon with `draft: true`. It works like any dungeon (lobby, invite link), but `useDungeonRefs` leaves drafts out of Your dungeons (and the library's dungeon pickers). It's saved (`draft: false`) by the first change the master makes in the lobby (setup, visibility, lore, items, NPCs, creatures: each write calls `keepDungeon()`) or when a player joins (the join write sets `draft: false` too). Picking the same template again reopens the existing preview (`findDraft`). The Dungeons dashboard deletes the user's previews older than a day (`clearOldDrafts`, with every subcollection).

Dungeons created before the wizard only have `name`, `master`, `createdAt` — the UI treats every other field as optional. Dungeons created before rule systems have a `gameplay` field (`story`/`balanced`/`calculated`) instead of `system`; the UI ignores it.

**Access (see `firestore.rules`):**
- **Read:** the master, any uid in `players`, or anyone signed in if `visibility` is `link`/`public` (only `public` ones are listable).
- **Update:** the master can change anything but `master` (and `system`, once set). Any other signed-in user may only add *their own* uid to `players` (that's the "join" action) and set `draft` to `false` — nothing else.
- **Delete:** master only.

**Sharing / joining:** the dungeon dashboard has a "Copy invite link" button → `/dungeons/{id}/join`. That page can't read the dungeon (the visitor isn't a member yet), so it just offers "Join dungeon", which does `arrayUnion(uid)` on `players`. Knowing the id is effectively the invite. After joining, the player picks a character on the dungeon dashboard (see `party` below). Joined dungeons show on the Dungeons dashboard via `where("players", "array-contains", uid)`, which the read rule allows. Public dungeons (other people's) show below them via `where("visibility", "==", "public")` (capped at 50); that `where` is what lets the list rule allow the query.

**Picking a dungeon for a library entry:** Play / Use on a character, NPC or creature opens `/dungeons?use={collection}/{id}`. Every dungeon row then gets an action: characters can "Play here" in dungeons the user runs or has joined and "Join & play" in public ones (joins via `arrayUnion`, then sets the party doc); NPCs/creatures can only be added to dungeons the user runs ("DM only" elsewhere); other rule systems show "Other rules". Create goes to `/dungeons/new?with={collection}/{id}`, which locks the rule system to the entity's, presets its world, and adds it after the dungeon is saved (NPC/creature copy with a pre-generated id; a character as the DM's own party doc). The Join card there accepts a pasted invite link (or bare id) and forwards to the join page.

**Querying:** the Dungeons dashboard (`app/dungeons/page.tsx`) subscribes live (`onSnapshot`) to `where("master", "==", uid)` and sorts by `createdAt` client-side in JS rather than using `orderBy` — `where` + `orderBy` on a different field needs a composite index. Switch to server-side `orderBy("createdAt", "desc")` + composite index once lists get big.

**Dungeon dashboard:** `app/dungeons/[id]/page.tsx` shows the dungeon live. The master sees type/system tags, the three text sections (world story, equipment, technology/magic; editable via "Edit setup"), the players/invite panel with the party's characters, the Items panel, and the NPC and creature lists. Players see the header, the text sections, and a "Your character" panel.

## `dungeons/{id}/items`

Structured items. Edited with `components/items-editor.tsx` (a "Create item" form with the list below it; Edit loads an item back into the form) in two places:
- **Creation wizard (items step):** items are held in memory and written in one `writeBatch` right after the dungeon doc is created. Next is blocked while the form has un-added input.
- **Dungeon dashboard:** `components/dungeon-items-panel.tsx` reads and writes the subcollection live.

Both offer **Add from catalog** (the built-in catalog for the dungeon's world type; see `documentation/items.md`), which adds a private copy.

| Field | Type | Notes |
|---|---|---|
| `name` | `string` | Required, 1–100 chars. |
| `description` | `string` | Required, non-empty. |
| `durability` | `int` | Required, 0–9999. |
| `strength` | `int` | Required, 0–9999. |
| `effects` | `string` | Optional (`""` when unset). |
| `lore` | `string` | Optional (`""` when unset). |
| `category` | `string` | `weapons` \| `armor` \| `consumables` \| `tools` \| `relics` \| `other` (`lib/items.ts`). Missing = `other`. |
| `rarity` | `string` | `broken` \| `poor` \| `standard` \| `rare` \| `legendary` \| `mythical` (`lib/rarity.ts`). Missing = `standard`. |
| `visibility` | `string` | See Privacy. Chosen in the item form. |
| `createdAt` | `Timestamp` | `serverTimestamp()`; list sorted oldest-first client-side. |

Validation lives in `parseItemForm()` in `lib/items.ts` and is mirrored in `firestore.rules`, which also rejects unknown keys. **Access:** master reads/writes all; others read only `link`/`public` items in dungeons they can see (see Privacy).

## `dungeons/{id}/npcs` and `dungeons/{id}/creatures`

Managed by `components/dungeon-entity-list.tsx` on the dungeon dashboard. Each entry is a **snapshot copy** of a library NPC/creature (`addEntityToDungeon()` in `lib/entity-actions.ts`), added from the library picker, from the library entity's page, or by "New NPC/creature" (the wizard with the system locked, which adds the result here).

| Field | Type | Notes |
|---|---|---|
| `name` | `string` | 1–100 chars. |
| `system` | `string` | Must equal the dungeon's `system` (enforced in rules). |
| `sheet` | `map` | Copy of the library entity's sheet at the time it was added. |
| `world`, `details` | | Copied from the library entity (`world` absent for pre-world entities). |
| `visibility` | `string` | Starts as the library entity's setting; the master can change it per dungeon. |
| `sourceId` | `string` | Id of the library doc it was copied from, `"template"` for ones a dungeon template created (`lib/create-from-template.ts`), or `"catalog:{id}"` for ready-made ones (`lib/npc-catalog/`). |
| `createdAt` | `Timestamp` | `serverTimestamp()`; list is sorted oldest-first client-side. |

Older entries have only `name` + `description` (free text); they still display and can be removed, but new ones can't be created that way.

**Editing:** Edit on an entry opens `/dungeons/{id}/edit/{npcs|creatures}/{entryId}`, the entity wizard editing this copy (not the library entry); saving returns to the lobby.

**Access:** master creates/deletes, and may update everything except `system` and `sourceId`; others read only `link`/`public` copies in dungeons they can see (see Privacy). Rules reject unknown keys.

## `dungeons/{id}/dm/notes`

The DM's private notes (`lib/dungeon-notes.ts`): `worldStory` (history, factions, secrets), `powerSystem` (how magic/technology really works; labelled "Magic" for medieval dungeons and "Technology" for the rest via `powerSystemLabel()`), `updatedAt`. Written by the wizard, templates and Edit setup.

**Access:** master only (read, write, delete). This is what keeps the DM's story out of players' hands: the dungeon doc itself is readable by every player.

**What players see** (lobby, non-master): "The story so far" (`playerIntro`), Your character, "What you have" (`equipment` + items set to link/public), "What you know" (lore, backstories, NPCs and creatures set to link/public; NPCs/creatures show name and description only, never stats). Setting an entry to Link/Public is how the DM reveals it.

## `dungeons/{id}/lore`

A dungeon's lore and backstories (`lib/dungeon-lore.ts`), shown in the lobby's Lore and Backstories panels and edited on `/dungeons/{id}/lore/new` (`?kind=` creates, `?edit={id}` edits).

| Field | Type | Notes |
|---|---|---|
| `kind` | `"lore" \| "backstory"` | Lore = world history, places, rumors. Backstory = someone's past (usually an NPC; `title` is their name). |
| `title` | `string` | 1–100 characters. |
| `body` | `string` | 1–5000 characters. |
| `visibility` | `string` | Private / link / public, as everywhere. Link/public entries are shown to players and viewers. |
| `createdAt` | timestamp | |

Rules: the master reads and writes everything; anyone who can see the dungeon reads link/public entries (queries must filter on `visibility`).

## `dungeons/{id}/party`

One doc per member, doc id = their uid: the character they're playing in this dungeon. Players and the master can each set their own (a DM can play their own character, e.g. when a dungeon is created for that character). Set from the "Your character" panel on the dungeon dashboard (`components/dungeon-party-panel.tsx`), "Play here" / "Join & play" on the Dungeons dashboard in picking mode or on a character's library page (`components/use-in-dungeon.tsx` → `setPartyCharacter()` in `lib/entity-actions.ts`), or by creating a dungeon for a character.

| Field | Type | Notes |
|---|---|---|
| `characterId` | `string` | Library `characters` doc id. |
| `name` | `string` | 1–100 chars. |
| `system` | `string` | Must equal the dungeon's `system`. |
| `sheet` | `map` | Snapshot of the character sheet, so the master can read it (library docs are owner-only). |
| `world`, `details` | | Copied from the character. |
| `playerName` | `string` | The player's display name at the time, ≤100 chars. |
| `updatedAt` | `Timestamp` | `serverTimestamp()`. |

**Access:** read by the master and any player; create/update only by that player (uid matches doc id, must be in `players`), with matching system; delete by that player or the master.

## `characters`, `npcs`, `creatures` (libraries)

Top-level collections, one doc per entity, created by the full-screen wizard at `/libraries/new` (or `/libraries/{collection}/new` with the kind preset) (`components/create-entity-wizard.tsx`), listed at `/libraries/{collection}` and shown at `/libraries/{collection}/{id}`. Types and helpers: `lib/entities.ts`; sheet shapes: `lib/srd5.ts` and `lib/narrative.ts`.

| Field | Type | Notes |
|---|---|---|
| `owner` | `string` | Creator's uid; must match the signed-in user. |
| `system` | `string` | `strict` or `creative`. Can't change after creation. |
| `name` | `string` | 1–100 chars. |
| `world` | `string` | World type it was made for (same ids as dungeon `type`). Optional in rules: entities made before world types have none. Only changes names, never mechanics; see `lib/worlds.ts`. |
| `visibility` | `string` | See Privacy. Chosen on the wizard's Review step; changed from the entity's page. |
| `details` | `map<string,string>` | World-specific answers (homeland, augmentations…), keyed by field id from `lib/worlds.ts`; ≤10 entries. Empty answers are left out. |
| `sheet` | `map` | Shape depends on kind × system: `StrictCharacterSheet`, `StrictStatBlock`, `CreativeCharacterSheet`, `CreativeThreatSheet`. Validated by the wizard steps client-side only; rules just check it's a map. |
| `createdAt` | `Timestamp` | `serverTimestamp()`; lists sorted oldest-first client-side. |

**Access:** owner only (read/create/update/delete); rules reject unknown keys. Queried with `where("owner", "==", uid)`. Edited at `/libraries/{collection}/{id}/edit` (update keeps `system`; editing a character also refreshes its `party` copies via `syncPartyCharacter()`).

## `items` (Items library)

The user's own items, at `/libraries/items` (`app/libraries/items/page.tsx`: the shared `ItemsEditor` with Add from catalog and a View link per item) and `/libraries/items/{id}` (`app/libraries/items/[id]/page.tsx`: the item's card with its rarity glow, the privacy control with Copy link, Edit (→ `/libraries/items?edit={id}`), Delete, and **Add to a dungeon**, which copies it as a private item into `dungeons/{id}/items` of a dungeon the user runs). Live list: `hooks/use-library-items.ts`; parsing: `toLibraryItem()` in `lib/items.ts`.

Same fields as `dungeons/{id}/items` (name, description, durability, strength, effects, lore, category, rarity, visibility, createdAt) plus:

| Field | Type | Notes |
|---|---|---|
| `owner` | `string` | Creator's uid; must equal `request.auth.uid` on create/update. |

**Access:** owner reads/writes all; anyone signed in can open a `link`/`public` item by URL; only `public` ones appear in queries. Rules (`match /items/{itemId}`) re-check the same validation as dungeon items and reject unknown keys. Copies in dungeons are independent: editing or deleting the library item doesn't touch them.

## `lore` (Lore and Backstories libraries)

Reusable text entries the user owns, lore and backstories together, told apart by `kind` (`lib/library-lore.ts`), with the same fields as `dungeons/{id}/lore` (`kind`, `title`, `body`, `visibility`, `createdAt`) plus `owner`. Pages: `/libraries/lore` (list; tap a card for View / Edit / Delete; `?created=` / `?updated=` highlights the one just saved), `/libraries/lore/new` (full-screen form; `?edit={id}` edits) and `/libraries/lore/{id}` (full text, privacy with Copy link, Edit, Delete, and **Add to a dungeon**, which copies it as a private entry into `dungeons/{id}/lore` of a dungeon the user runs and calls `keepDungeon()`). Backstories have the same three pages under `/libraries/backstories`; their form suggests the names of the user's library characters and NPCs. Shared components: `components/library-lore-{list,form,detail}.tsx`; live list: `hooks/use-library-lore.ts` (`where owner ==` + `where kind ==`).

| Field | Type | Notes |
|---|---|---|
| `owner` | `string` | Creator's uid; must equal `request.auth.uid`. |
| `kind` | `string` | `lore` \| `backstory`. Can't change after creation. |

**Access:** like the Items library: owner reads/writes all; anyone signed in can open a `link`/`public` entry by URL; only `public` ones appear in queries. Rules reject unknown keys and re-check the same limits as dungeon lore (title 1–100, body 1–5000). Copies in dungeons are independent.

## Open questions

- Equipment/world story/power system are still free text; items are structured (see above). Dungeons created before structured items may still have an old `items` string field. The UI ignores it. Type and gameplay can't be changed after creation yet.
- Sheets inside the library maps aren't validated by rules (only shape at the top level). NPC/creature copies in dungeons are snapshots and don't follow edits to the library version.
- No dungeon delete in the UI yet (rules allow it). No way for a player to leave, or for the DM to remove a player.
- Story arcs aren't built. The Dungeons lists already show an arc count read from an `arcs` array on the dungeon doc, so it reads 0 everywhere until arcs (and a rules change to allow the field) land.
- No other collections exist yet (other library content, friends, sessions/logs). Add a section here for each as they're built.
