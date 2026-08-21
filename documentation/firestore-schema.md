# Firestore Schema

The data model for what's actually stored in Firestore, collection by collection. Update this file in the same pass any time a collection's fields or access rules change — `firestore.rules` and this file should never drift apart.

**Setup status:** Firebase is wired up via the client SDK only (`lib/firebase.ts`) — there's no Firebase CLI project locally (no `firebase.json`/`.firebaserc`), so `firestore.rules` isn't auto-deployed. Apply rule changes by pasting `firestore.rules` into the Firebase console: **Build → Firestore Database → Rules tab → Publish.**

## `dungeons`

Created from the dashboard's "Create dungeon" dialog (`components/create-dungeon-dialog.tsx`).

| Field | Type | Notes |
|---|---|---|
| `name` | `string` | Dungeon name, 1–100 chars (enforced in rules). Only field collected in the current create form. |
| `master` | `string` | The creating user's Firebase Auth `uid`. Set client-side from `auth.currentUser.uid` at creation; rules reject a `create` where this doesn't match the signed-in user, and reject any `update` that changes it. |
| `createdAt` | `Timestamp` | Set via `serverTimestamp()`. Used to order the dashboard's "Your dungeons" list (newest first). |

**Access (see `firestore.rules`):** only the `master` can read, update, or delete a given dungeon. Nobody else has any access — there's no player/invite system yet, so there's currently no legitimate reason for anyone but the creator to see a dungeon. Loosen this once players can be added to a dungeon (likely: add a `players` array or a `members` subcollection, and extend the read rule to include membership).

**Querying:** the dashboard subscribes live (`onSnapshot`) to `where("master", "==", uid)` — the "all dungeons this person has created" query — and sorts by `createdAt` client-side in JS rather than using `orderBy` in the query. That's deliberate: `where` + `orderBy` on a different field needs a composite index, and skipping it avoids needing to create/wait on one during early dev. Once dungeon lists are big enough that client-side sort/pagination stops making sense, switch back to a server-side `orderBy("createdAt", "desc")` and create the composite index Firestore will ask for (console link from the error, or Firestore Database → Indexes → Composite → Add).

**Editing:** `app/dungeons/[id]/page.tsx` shows a single dungeon by id (live via `onSnapshot`) with an Edit control that calls `updateDoc` on just the `name` field. If the signed-in user isn't that dungeon's `master`, the rules deny the read/write and the page shows an error rather than the dungeon.

## Open questions

- What else a dungeon needs beyond `name` (description, map data, NPCs, encounters — the actual "dungeon creation" feature scope) isn't designed yet. This is just enough to prove the create → store → list → view → edit loop works end-to-end.
- No delete yet — only create/read/update are wired up in the UI (rules already allow delete, just nothing calls it).
- No other collections exist yet (characters, sessions/logs, campaigns). Add a section here for each as they're built.
