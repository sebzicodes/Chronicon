# Firestore Schema

The data model for what's actually stored in Firestore, collection by collection. Update this file in the same pass any time a collection's fields or access rules change — `firestore.rules` and this file should never drift apart.

**Deploying rules:** `npx firebase-tools deploy --only firestore:rules` (config in `firebase.json` / `.firebaserc`, project `chronicon-1cccd`; run `npx firebase-tools login` once first). Or paste `firestore.rules` into the Firebase console: **Build → Firestore Database → Rules tab → Publish.**

## `users`

One profile per user, doc id = their `uid`. Created at sign up (`app/start/page.tsx`) and edited on `/profile`. Types, limits and helpers live in `lib/profile.ts`; `hooks/use-profile.ts` reads it live (the avatar in the header uses it too, so a name change shows everywhere at once).

| Field | Type | Notes |
|---|---|---|
| `displayName` | `string` | Required, 1–50 chars. Also copied to the Firebase Auth `displayName`. Source of the avatar initials. |
| `bio` | `string` | 0–500 chars. |
| `tags` | `string[]` | Up to 10, each ≤30 chars (per-tag length checked client-side only). Entered comma-separated, de-duplicated case-insensitively. |
| `createdAt` | `Timestamp` | `serverTimestamp()` on create; can't change on update. |

Older accounts may have no doc until they first save their profile; the UI falls back to the Auth name, then the email prefix.

**Access:** owner only (read/create/update/delete); rules reject unknown keys. Friends/search will need a wider read rule later.

## `dungeons`

Created by the full-screen multi-step wizard at `/dungeons/new` (`components/create-dungeon-wizard.tsx`, reached from the dashboard's "Create dungeon" button). Steps, in order: name → type → gameplay → world story → items → equipment → technology/magic. Option ids/labels live in `lib/dungeon-options.ts`.

| Field | Type | Notes |
|---|---|---|
| `name` | `string` | 1–100 chars (enforced in rules on create and master update). |
| `type` | `string` | One of `medieval`, `post-apocalyptic`, `modern-day`, `future-civ`, `type-2-civ` (enforced on create). "Create new" is shown but disabled. |
| `gameplay` | `string` | One of `story`, `balanced`, `calculated` (enforced on create). "Create new game system" is shown but disabled. |
| `worldStory` | `string` | Free text, optional (may be `""`). |
| `equipment` | `string` | Free text, optional. |
| `powerSystem` | `string` | Free text, optional. Labelled "Magic" for medieval dungeons and "Technology" for the rest (`powerSystemLabel()`). |
| `master` | `string` | Creator's `uid`. Must match the signed-in user on create; can never change. |
| `players` | `string[]` | uids of players who joined via the invite link. Must be `[]` on create. |
| `createdAt` | `Timestamp` | `serverTimestamp()`. Used to order the dashboard list. |

Dungeons created before the wizard only have `name`, `master`, `createdAt` — the UI treats every other field as optional.

**Access (see `firestore.rules`):**
- **Read:** the master, or any uid in `players`.
- **Update:** the master can change anything but `master`. Any other signed-in user may only add *their own* uid to `players` (that's the "join" action) — nothing else.
- **Delete:** master only.

**Sharing / joining:** the dungeon dashboard has a "Copy invite link" button → `/dungeons/{id}/join`. That page can't read the dungeon (the visitor isn't a member yet), so it just offers "Join dungeon", which does `arrayUnion(uid)` on `players`. Knowing the id is effectively the invite. No character is attached yet — that waits for character creation. Joined dungeons show on the Dungeons dashboard via `where("players", "array-contains", uid)`, which the read rule allows. The Join card there accepts a pasted invite link (or bare id) and forwards to the join page.

**Querying:** the Dungeons dashboard (`app/dungeons/page.tsx`) subscribes live (`onSnapshot`) to `where("master", "==", uid)` and sorts by `createdAt` client-side in JS rather than using `orderBy` — `where` + `orderBy` on a different field needs a composite index. Switch to server-side `orderBy("createdAt", "desc")` + composite index once lists get big.

**Dungeon dashboard:** `app/dungeons/[id]/page.tsx` shows the dungeon live. The master sees type/gameplay tags, the three text sections (world story, equipment, technology/magic; editable via "Edit details"), the players/invite panel, the Items panel, and the NPC and creature lists. Players see only the header and text sections.

## `dungeons/{id}/items`

Structured items. Edited with `components/items-editor.tsx` (an "Add item" form with the list below it; Edit loads an item back into the form) in two places:
- **Creation wizard (items step):** items are held in memory and written in one `writeBatch` right after the dungeon doc is created. Next is blocked while the form has un-added input.
- **Dungeon dashboard:** `components/dungeon-items-panel.tsx` reads and writes the subcollection live.

| Field | Type | Notes |
|---|---|---|
| `name` | `string` | Required, 1–100 chars. |
| `description` | `string` | Required, non-empty. |
| `durability` | `int` | Required, 0–9999. |
| `strength` | `int` | Required, 0–9999. |
| `effects` | `string` | Optional (`""` when unset). |
| `lore` | `string` | Optional (`""` when unset). |
| `createdAt` | `Timestamp` | `serverTimestamp()`; list sorted oldest-first client-side. |

Validation lives in `parseItemForm()` in `lib/items.ts` and is mirrored in `firestore.rules`, which also rejects unknown keys. **Access:** master only, so players can't see items yet.

## `dungeons/{id}/npcs` and `dungeons/{id}/creatures`

Managed by `components/dungeon-entity-list.tsx` on the dungeon dashboard.

| Field | Type | Notes |
|---|---|---|
| `name` | `string` | 1–100 chars. |
| `description` | `string` | Free text (notes, stats…), optional. |
| `createdAt` | `Timestamp` | `serverTimestamp()`; list is sorted oldest-first client-side. |

**Access:** master only (read/create/update/delete), checked with a `get()` on the parent dungeon. Players can't see NPCs or creatures.

## Open questions

- Equipment/world story/power system are still free text; items are structured (see above). Dungeons created before structured items may still have an old `items` string field. The UI ignores it. Type and gameplay can't be changed after creation yet.
- What "story based" vs. "calculated" gameplay actually changes in the app (dice rules, automation) isn't designed yet; it's just stored.
- No dungeon delete in the UI yet (rules allow it). No way for a player to leave, or for the DM to remove a player.
- No other collections exist yet (characters, library content, friends, sessions/logs). Add a section here for each as they're built.
