# Chronicon

## What this is

Chronicon is a web app for Dungeons & Dragons players and DMs. Planned/target features:

- **Character creation** — players build and manage their characters.
- **Dungeon creation** — DMs build their own dungeons/campaigns.
- **Voice-to-text session logs** — players speak during a session and it gets transcribed into a running log of decisions/events.
- **Player stat tracking** — ongoing tracking of character stats over time.
- **Interactive map with fog of war** — DMs get full control and visibility of the map, including NPC and player positions. Players see a fog-of-war view: areas stay hidden until their character has actually discovered them.
- **Virtual dice roller** — a stretch feature under consideration (e.g. a virtual d20/dice roll tool integrated into the app).

The project is very early — most of the above is still unbuilt (see "Current state" below), but auth and the first slice of dungeon creation now work end-to-end.

## Tech stack

- **Framework**: Next.js `16.4.6` (App Router), React `19.2.4`, TypeScript, `type: module` in package.json.
  - ⚠️ This is a very recent Next.js release. `AGENTS.md` in the repo root explicitly flags that this version has breaking changes vs. what's likely in an LLM's training data — APIs, conventions, and file structure may differ. **Check `node_modules/next/dist/docs/` for the actual current docs before writing Next-specific code**, and watch for deprecation warnings.
- **UI**: [shadcn/ui] — `components.json` config:
  - style: `base-vega`, base color: `mist`, CSS variables enabled, no class prefix.
  - Primitives are **`@base-ui/react`**, not Radix (this shadcn setup uses base-ui, so don't assume Radix APIs).
  - Icon library: **hugeicons** (`@hugeicons/react` + `@hugeicons/core-free-icons`), not lucide-react.
  - RTL support enabled.
  - Add new shadcn components with `npx shadcn@latest add <component>` — they land in `components/ui/`.
- **Styling**: Tailwind CSS v4 (via `@tailwindcss/postcss`), `tw-animate-css`, `class-variance-authority` + `clsx` + `tailwind-merge` (the `cn()` helper in `lib/utils.ts`).
- **Fonts**: Geist (sans) + JetBrains Mono, loaded via `next/font/google` in `app/layout.tsx`.
- **Theming**: `next-themes` via `components/theme-provider.tsx` (dark mode toggle already wired up — press `d` to toggle on the current placeholder page).
- **Backend**: **Firebase**, wired up via the client SDK in `lib/firebase.ts`.
  - **Server secrets**: `FIREBASE_SERVICE_ACCOUNT` (the service account JSON) in `.env.local` and Vercel env, for server routes using `firebase-admin` (`lib/server/firebase-admin.ts`), and `CRON_SECRET` (Vercel env) for the daily cleanup cron. Never commit them.
  - **Rules gate:** `signedIn()` in `firestore.rules` requires a verified email AND a two-factor sign-in (dev test account exempt), so unfinished sign-ups can't save or read anything.
  - **Auth**: email/password plus **required two-factor authentication with an authenticator app** (with backup codes for a lost phone) (TOTP via Firebase Auth multi-factor; needs the Identity Platform upgrade; see `documentation/two-factor.md`). `hooks/use-auth.ts` exposes the current user client-side; `/start` signs up, `/login` signs in, `/dashboard` is gated on being signed in.
  - **Database**: **Firestore** (not Realtime Database) — see `documentation/firestore-schema.md` for the collection-by-collection schema, kept in sync with `firestore.rules`.
  - The Firebase web config (`apiKey`, etc.) is hardcoded directly in `lib/firebase.ts`, not env vars — it's a public project identifier, not a secret; access is controlled by Firestore security rules, not by hiding this config.
  - Firebase CLI config: `firebase.json` + `.firebaserc` (project `chronicon-1cccd`), plus `firestore.indexes.json` for composite indexes (deploy with `npx firebase-tools deploy --only firestore:indexes`). Deploy rules with `npx firebase-tools deploy --only firestore:rules` (rules take up to a minute to apply); run `npx firebase-tools login` once first. Pasting into the console's Rules tab still works too.
- **Path alias**: `@/*` maps to the project root (see `tsconfig.json`), matching the shadcn aliases (`@/components`, `@/components/ui`, `@/lib`, `@/hooks`).
- **Tooling**: ESLint (`eslint-config-next`, flat config in `eslint.config.mjs`), Prettier with `prettier-plugin-tailwindcss` for class sorting (no semicolons, double quotes, tab width 2, print width 80 — see `.prettierrc`).
  - Scripts: `npm run dev`, `build`, `start`, `lint`, `format`, `typecheck`, `test` (Node's built-in runner over `lib/**/*.test.ts`; Node 24 runs TypeScript directly, so files the tests import use relative imports with `.ts` extensions, allowed by `allowImportingTsExtensions`).

## Project structure

```
app/                  Next.js App Router
  api/cron/cleanup-unfinished/route.ts  Daily (vercel.json cron, CRON_SECRET): deletes unfinished sign-ins >2 days old made after the rules gate, with no profile (?dryRun=1 lists them)
  api/moderation/publish/route.ts  The only way content gets `listed` (shown publicly): checks the doc server-side (lib/server/publish.ts), rate-limited, see documentation/moderation.md
  api/moderation/check-names/route.ts  Stamps checkedNames on a dungeon/character/collective after the always-clean check (invites and party joins need it)
  api/profile/username/route.ts  The only way to claim a username (format, words, availability)
  api/profile/directory/route.ts  Rebuilds your public directory listing server-side (clean bio/tags/links only)
  api/reports/route.ts  Report something (one per person per thing); hides it at 3 reporters or 1 minor-safety report
  api/blocks/route.ts   Block / unblock someone (server-written; rules enforce it)
  api/support/route.ts  Server route: "Can't get in?" request (password checked) → supportRequests/{uid} + a note in each admin's inbox
  api/admin/support/route.ts  Admins only (ID token + lib/admins.ts): list open requests, approve (remove 2FA + backup codes) or dismiss
  admin/moderation/page.tsx  Moderators (admin custom claim): queue (child safety first), watch list, audit log; Approve / Keep unlisted / Remove (strike) / Warn / Suspend / Child abuse material
  api/admin/moderation/route.ts  Moderators only: GET queue/watch/audit, POST actions (lib/server/moderation-admin.ts)
  admin/support/page.tsx  Admin page: Support requests (Settings → Admin)
  api/recover/route.ts  Server route (firebase-admin): redeem a 2FA backup code (password + code), remove the lost authenticator
  layout.tsx          Root layout: fonts, ThemeProvider, page metadata
  manifest.ts, apple-icon.tsx  Web app manifest + Home Screen icon (installable; iPhones need it for notifications)
  page.tsx            Landing page (hero, problem, features, DM/player split, CTA, footer)
  start/page.tsx      Sign up (email/password); one account per email: a used email gets "Sign in instead" (→ /login?email=)
  login/page.tsx      Sign in (email/password)
  security/setup/page.tsx  Required 2FA setup: verify email, then scan a QR code into an authenticator app and confirm a code, then save 10 backup codes; signed-in pages send accounts without 2FA here
  welcome/page.tsx    After sign up and 2FA setup, before the dashboard (creates the profile): date of birth (13+ only; stores just the age band), username, D&D experience, city, profile privacy (dashboard redirects here while there's no username); New/Beginner players go on to /tutorial
  tutorial/page.tsx   Step-by-step walkthrough (WizardFrame): tabletop RPG basics (roles, dice, a scene, Strict vs Creative), then the app (dashboard, making a character, joining, running a game); linked from the dashboard
  dashboard/page.tsx  Main dashboard (hub): greeting, links to Dungeons / Libraries / Friends, "On the horizon" cards
  dungeons/page.tsx   Dungeons dashboard: Create, Join (paste invite link), Templates (Strict / Creative buttons open a list of that system's template for every world type; tapping one creates the whole dungeon and opens its lobby; ?templates=strict|creative), your + joined + public dungeons; ?use={collection}/{id} (library Play/Use) turns it into a picker and Create into "create a dungeon for X" (/dungeons/new?with=…, adds it on save)
  libraries/page.tsx  Libraries dashboard: lore, backstories, characters, NPCs, creatures, items, maps
  libraries/lore/page.tsx        Lore library: your lore entries (tap for View / Edit / Delete); New → full-screen form
  libraries/lore/new/page.tsx    Full-screen create/edit (?edit={id}) for a library lore entry
  libraries/lore/[id]/page.tsx   One lore entry: full text, privacy + Copy link, edit, delete, add a copy to a dungeon you run
  libraries/backstories/…        Same three pages for backstories (the form suggests your characters' and NPCs' names)
  libraries/items/page.tsx       Items library: your items (add by hand or from the catalog, edit, remove, View); ?edit={id} opens one in the form
  libraries/items/[id]/page.tsx  One item: rarity-glow card, privacy + Copy link, edit, delete, add a copy to a dungeon you run
  libraries/maps/page.tsx        Maps library: your maps (View / Open / Delete), world filter, Add from templates
  libraries/maps/[id]/page.tsx   One map full size: legend, privacy + Copy link, Add to a dungeon you run (same world), delete; others can save a copy
  libraries/[kind]/page.tsx       Library list for characters|npcs|creatures, filterable by rule system
  libraries/new/page.tsx          Creation from scratch: game system → PC/NPC/creature → world type → build
  libraries/[kind]/templates/page.tsx  Templates for characters|npcs|creatures: pick rules + world, then each ready-made one can be viewed, added as is, or "Edit, then add" (wizard with ?template=; leaving it adds nothing)
  libraries/[kind]/new/page.tsx   Same wizard with the kind preset (?system=&world=&dungeon= preset those and add the result to that dungeon; ?template={id} with system+world starts from a template)
  libraries/[kind]/[id]/page.tsx  Sheet view + compatible dungeons (play here / add to dungeon), edit, delete
  libraries/[kind]/[id]/edit/page.tsx  Same wizard pre-filled (system/kind fixed); saving returns to the list
  (List cards: tap to reveal View / Edit / Delete / Play — View opens the sheet, Play/Use opens the Dungeons dashboard in picking mode; after create or edit the list highlights the saved one via ?created= / ?updated=)
  browse/page.tsx     Browse hub: one tile per public listing (dungeons, characters, NPCs, creatures, items, maps, lore, backstories); Dashboard tile, Libraries "Browse public"
  browse/[category]/page.tsx  One public listing (lib/public-listings.ts): everyone's Public entries, newest first, search + filters (world, rules, item kind, rarity; ?world= ?system= ?kind= ?rarity= preset them), creator @username, tap opens the entry's own page
  terms/, privacy/, community-guidelines/  Public policy pages (drafts; documentation/policies.md), linked from the landing footer and accepted at sign-up
  licenses/page.tsx   Public attribution page (SRD 5.2 CC BY, creative-mode note), linked from the landing footer
  friends/page.tsx    Friends dashboard: friends list (message, remove, accept/decline requests), Players list of every public profile filtered by city / experience (only for public profiles), search by name or @username with Add friend; chat, share placeholders
  collectives/page.tsx       Collectives dashboard: yours, Discover (public ones), Create a collective (with privacy)
  collectives/[id]/page.tsx  A collective's page: name, description, Join (public or invited); Feed (members post, author/owner delete); Party; Dungeons (DMs add theirs, each shows its DM and party members) (members, Invite friends, Leave, owner Remove); owner edits, sets privacy, deletes
  chat/page.tsx       Messaging Lounge: one list of conversations (latest first, unread bold, short preview of the last message) then friends not yet messaged ("Say hello"); opened from the chat bubble in the header (unread count)
  chat/[uid]/page.tsx One conversation with a friend: live messages, Enter to send
  inbox/page.tsx      Inbox: messages, friend requests (accept/decline), dungeon invites (join), reply, delete; opened from the envelope in the header
  players/[uid]/page.tsx  Someone else's profile: only their public info (directory listing); private profiles show just the name you know them by; their public collectives + mutual ones; Add friend, message if friends
  settings/page.tsx   App settings (gear in the header on your own profile): appearance System/Light/Dark, message notifications, tutorial, sign out
  profile/page.tsx    Profile (opened from the avatar, top right): initials avatar, name, bio, tags, profile privacy (private/public), sign out
  dungeons/new/page.tsx   Full-screen dungeon creation wizard (auth-gated)
  dungeons/[id]/page.tsx  Dungeon lobby: accordion sections in labelled groups (DM: The world = Story, Lore, Items, Maps · Who lives here = NPCs, Backstories, Creatures · then the Lobby card at the bottom = who's joined + their characters, Copy invite link, Invite friends, Begin the Adventure; the DM has no "Your character" section; players: The story = Story so far, What you know, Maps · You = Your character, What you have; headers show counts, open state remembered per dungeon, Expand/Collapse all), ?created={section}/{id} opens that section and outlines what was just made
  dungeons/[id]/lore/new/page.tsx  Full-screen create/edit for a lore entry or backstory (?kind= / ?edit=), returns to the lobby
  dungeons/[id]/edit/[collection]/[entryId]/page.tsx  Edit a dungeon's own NPC/creature copy in the entity wizard, returns to the lobby
  dungeons/[id]/join/page.tsx  Invite-link target: adds the visitor to the dungeon's players
  globals.css         Tailwind + shadcn CSS variables
components/
  theme-provider.tsx        next-themes wrapper
  publish-watcher.tsx       PublishWatcher (in the header: sends your Public docs that aren't listed to the publish route) + useDungeonEntryPublisher (lobby, DM)
  app-page.tsx              Auth-gated page shell (redirects to /login, renders AppHeader; `accent` = the section's color: strip + glow at the top, inherited by every card) + PageTitle (optional section icon) + PageAccent
  app-header.tsx            Signed-in header: wordmark → /dashboard, optional back link, Messaging Lounge + inbox icons, avatar → /profile (a gear → /settings while on your own profile or Settings)
  user-avatar.tsx           Avatar: profile picture (src) or initials in a circle
  profile-photo-picker.tsx  Your profile's big avatar with Add / Change / Remove photo
  profile-collectives.tsx   On a profile: their public collectives plus ones you share (Mutual)
  message-notifier.tsx      Header-mounted watcher: notification for each new message while the app is open (opt-in)
  notifications-toggle.tsx  Message notifications on/off for this device, with iPhone (Home Screen) / blocked explanations
  authenticator-help.tsx    Device-aware how-to for 2FA (set up / find your code), on sign up, setup and the sign-in code screen
  authenticator-shortcut.tsx  Next to a 2FA code box (sign in, setup): Android "Open {your authenticator}" (picked once, remembered per device), iPhone/Mac "Show my code" (focuses the box for Passwords AutoFill), Paste code everywhere
  delete-account.tsx        Profile → Delete account: first click opens "Are you sure?", then password + authenticator code, deletes everything and the sign-in
  person.tsx                PersonName / PersonAvatar: how anyone appears to others (@username, live), with the stored name as fallback
  profile-link.tsx          Wraps an avatar/name so tapping opens /players/{uid} (friends list, Players list, search; inbox has View profile)
  user-search.tsx           Name / @username search over public profiles (directory), with an optional per-result action; ProfileMeta line (@username · experience · city)
  city-input.tsx            City field with a dropdown of matching cities as you type (Open-Meteo geocoding, free, no key; only the typed text is sent); used on /welcome and /profile
  player-directory.tsx      Players list: all public profiles, City + Experience filters (shown only when your own profile is public)
  collective-feed.tsx       A collective's feed: post box for members, posts newest first
  collective-dungeons.tsx   A collective's dungeons with their parties (summary the DM writes and refreshes) + Add a dungeon you run
  collective-party.tsx      A collective's Party (members, Invite friends → inbox invite, Leave / Remove) + JoinCollective
  friends-list.tsx          Friends + pending requests, with Message/Remove or a custom per-friend action
  compose-message.tsx       Small "write a message" box that sends to someone's inbox
  section-card.tsx          Link tile for a section, or a dashed "Coming soon" placeholder without href
  create-dungeon-wizard.tsx Full-screen multi-step dungeon creation (writes a `dungeons` doc + its DM-only notes)
  dungeon-entity-list.tsx   A dungeon's NPCs/creatures: add matching-system entries from the library or create new
  dungeon-party-panel.tsx   PartyList (DM sees players' characters) + YourCharacter (player or DM picks a compatible character)
  use-in-dungeon.tsx        Per-dungeon Play here / Join & play / Add button for a library entry
  create-entity-wizard.tsx  Character/NPC/creature wizard: system → kind → world → name → system's builder steps → world details → review
  new-entity-page.tsx       Auth gate + query-param presets for the creation routes
  entity-builders/          Wizard steps + stored sheet per kind × system (strict-character, strict-statblock, creative-character, creative-threat)
  backstory-field.tsx       A character's Backstory box (Strict and Creative) + "Use lore or a backstory": pick from public lore/backstories or your library, swap a name for the character's (Replace … with), edit, then add or replace
  portrait.tsx              Portrait (draws a character headshot as layered SVG) + PortraitThumb (framed, or a silhouette)
  portrait-builder.tsx      The headshot editor: preview, Randomize, a tab per part with option previews, swatches + custom colors
  dashboard-art.tsx         The dashboard banner illustration (castle at dusk / night; colors from --art-* in globals.css)
  sheet-view.tsx            Read-only sheet for any kind × system
  wizard-frame.tsx          Full-screen step layout (progress, Back/Next, "Chronicon" wordmark → dashboard via onHome) shared by all creation wizards; useWizardHistory makes browser/phone back go back a step (leave via nav.leave(), not router.push)
  public-listing.tsx        PublicListing (search + filters + cards with View / Save to my library, used by /browse/[category]) and PlayerMadeSection (the "Player-made …" listing at the bottom of every library page, others' public entries only)
  save-copy.tsx             On someone else's shared item/character/NPC/creature/lore/backstory page: who made it + "Save a copy to my library" (private copy)
  browse-icons.ts           Icon per Browse category
  report-button.tsx         Report (reason + note → /api/reports) on others' public things, profiles, photos, posts, chat messages
  block-button.tsx          Block / Unblock (profiles, chats) + BlockedList (Settings)
  underage.tsx              "Chronicon is for ages 13 and up" (welcome, and sign-up on a device that turned someone away)
  legal-page.tsx            Layout for the policy pages + Contact (the legal contact, or a note until there is one)
  reveal.tsx                RevealButton (DM's Reveal / Hide), RevealTag, NewRevealTag (players)
  visibility.tsx            VisibilityPicker / VisibilityControl (with Copy link) / VisibilityTag
  dungeon-shared-content.tsx  What non-masters see of a dungeon's items/NPCs/creatures (only link/public ones)
  form-fields.tsx           Shared input classes, Field, NumberInput, OptionList, ChipPicker, Tag
  items-editor.tsx          "Create item" form + list below it (edit/remove) + "Add from catalog"; used by the wizard and the dashboard
  item-catalog-picker.tsx   Browse the built-in catalog by category and rarity, add copies
  rarity.tsx                RarityTag (colored label) + rarityGlowClass() (rarity-colored glow on item cards; CSS in globals.css)
  dungeon-items-panel.tsx   Dashboard Items section: items-editor backed by dungeons/{id}/items
  map-view.tsx              Draws a map as SVG from its data (seeded terrain per scale, palette per world, markers + labels)
  map-card.tsx              Map thumbnail card (View expands to full map + legend), ScaleTag, MapLegend
  map-picker.tsx            Pick maps to copy: Your library / Templates / Public tabs, filtered to one world type
  dungeon-maps-panel.tsx    Lobby Maps section (DM: Import from library / public, Delete, visibility) + DungeonSharedMaps (players)
  accordion-section.tsx     Collapsible lobby section: icon, title, summary, count, chevron
  dungeon-invite-friends.tsx  Invite friends list inside the lobby's Players section: Invite sends a dungeon invite to a friend's inbox
  dungeon-lore-panel.tsx    Lobby Lore / Backstories panel: list, visibility, edit, delete, New → full-screen form
  library-lore-list.tsx     Lore / Backstories library list (cards with View / Edit / Delete); takes the kind
  library-lore-form.tsx     Full-screen create/edit form for a library lore entry or backstory
  library-lore-detail.tsx   One library lore entry or backstory: text, privacy, edit, delete, Add to a dungeon (private copy)
  ui/                        shadcn-generated primitives (currently just button.tsx)
lib/
  utils.ts            cn() helper (clsx + tailwind-merge)
  portrait.ts         Character portraits as data (part lists, colors, default, readPortrait/sheetPortrait, randomPortrait), stored on the sheet as `sheet.portrait` (documentation/portraits.md)
  accents.ts          Section accent colors (ember, gold, moss, teal, sky, indigo, arcane, rose; one per content kind in CONTENT_ACCENTS), the `accent` prop on SectionCard / AccordionSection; CSS (`accent-*`, `sec-icon`, `sec-bar`, `sec-card`, `sec-section`, `sec-top` for a top stripe on panels) in globals.css; no accent = brand orange; an `accent-*` class on a list wrapper colors every card inside; `slot-list` on a <ul> makes each row a bordered card with the accent on its left edge
  server/clean-fields.ts  Always-clean fields: checkNames (checkedNames stamp), claimUsername, syncDirectoryEntry (shared with scripts/backfill-names.ts)
  server/reports.ts       fileReport + hideTarget (unlist + hold, move posts/messages/photos to heldContent, directoryHold)
  server/blocks.ts        setBlocked (blocks doc, ends friendship, directory hiddenFrom), blockedBy
  server/notify.ts        notifyModerators: admin inbox note + Discord webhook (DISCORD_WEBHOOK_URL, off until set)
  server/limits.ts        takeSlot: per-account rate-limit counters (rateLimits/{uid}_{name})
  server/moderation-admin.ts  Admin console: moderationQueue, watchList, auditLog, runAdminAction (strikes, suspensions, CSAM evidence)
  server/route-auth.ts    requireUser (ID token → uid + admin), requireAdmin (admin custom claim), json, readBody for API routes
  api.ts              callApi (signed-in calls to our routes), ensureNamesChecked
  server/publish.ts   Server side of the listed gate (shared with scripts/backfill-moderation.ts): load doc, decide(), write listed + moderation; rate limit, account standing
  moderation/         Content safeguards (documentation/moderation.md): words.ts (every word list), filter.ts (checkText → flagged/restricted/watch/clean, alwaysCleanError), extract.ts (every user-facing string in a doc, fingerprintText), publishing.ts (listed gate: ratings, PUBLISHABLE kinds, decide()), client.ts (requestPublish, contentHash); tests in *.test.ts (npm test), rules tests in tests/rules (npm run test:rules)
  dungeon-options.ts  Dungeon type option list for the wizard
  dungeon-templates/  Ready-made dungeons, one per world type × rule system (strict.ts, creative.ts): story, equipment, magic/tech, catalog items, NPCs, creatures, lore, backstories; maps.ts = each template's story maps (world, regions, every town/area; system/galaxy for sci-fi)
  create-from-template.ts  Writes a whole template dungeon (doc + items/npcs/creatures/lore) in one go
  character-templates.ts  12 premade player characters (6 Strict level-1 SRD builds, 6 Creative, one per playbook), named and described per world type; checked in character-templates.test.ts
  entity-templates.ts entityTemplates(kind, system, world): premade characters + the NPC/beast catalog, for the library Templates pages
  npc-catalog/        25 built-in NPCs + 10 beasts, each with a Strict stat block and a Creative threat, named per world type (entityCatalog(kind, system, world))
  dungeon-notes.ts    DM-only notes (dungeons/{id}/dm/notes): world story + magic/tech, master-only in firestore.rules
  dungeon-draft.ts    Template previews: keepDungeon() (call after any DM edit in a dungeon), findDraft, clearOldDrafts, deleteDungeon
  dungeon-lore.ts     Lore / backstory entries (dungeons/{id}/lore), validation mirrored in firestore.rules
  library-lore.ts     Lore + Backstories libraries (top-level `lore`, + owner, kind lore|backstory): per-kind paths and copy
  systems.ts          Rule systems (strict | creative), labels, SRD attribution text
  srd5.ts             Strict mode: SRD 5.2 data (species, classes, backgrounds, skills, CR) + 5e math
  narrative.ts        Creative mode: original 2d6 stats, basic moves, playbooks, threat tags
  worlds.ts           World flavor: per-world names for species/classes/backgrounds/playbooks/stats, detail prompts, name suggestions
  entities.ts         Character/NPC/creature kinds, library doc parsing, one-line sheet summaries
  entity-actions.ts   Add an NPC/creature to a dungeon; set a player's party character
  reveal.ts           Reveal to players: setRevealed(), readReveal(), "new" window
  visibility.ts       Privacy setting on all created content: private | link | public (enforced in firestore.rules)
  save.ts             withTimeout() for creation writes (Firestore waits forever when its connection is blocked); pair with pre-generated doc ids so retries don't duplicate
  maps.ts             Map types: scales (city → galaxy) and which world types allow which, marker kinds, parsing/copy fields (mirrored in firestore.rules)
  map-catalog.ts      Built-in maps: one basic map per world type × allowed scale (catalogMapsFor(world) adds template maps)
  map-actions.ts      Copy maps into a dungeon or the library, delete, set visibility
  items.ts            Item type, kinds (item/equipment/technology/artifact) and their categories, per-kind labels, form parsing/validation (mirrored in firestore.rules)
  rarity.ts           Item rarity: broken → poor → standard → rare → legendary → mythical
  item-catalog/       Built-in items per world type × category, fewer at each rarity (see documentation/items.md)
  public-listings.ts  Browse categories: which collection, filters, and how each doc becomes a listing entry (+ the fields a copy saves)
  library-copy.ts     saveLibraryCopy(): someone's shared entry → a private copy in your library
  collectives.ts      Collectives (groups as pages): type, create/update/delete, validation (mirrored in firestore.rules)
  notifications.ts    Message notification opt-in (per device), permission, showNotification via the service worker
  chat.ts             Chat between friends (chats/{pairId} + messages): send, mark read, unread
  inbox.ts            Inbox messages (users/{uid}/inbox): send, mark read, delete
  friends.ts          Friendships (friendships/{a_b}): request, accept, remove
  profile-photo.ts    Profile pictures: square-crop + shrink to a 256px JPEG data URL in the browser, saved on handles/{uid}
  links.ts            Profile links: normalize a pasted URL, recognise the site (icon id, label, account name), read older platform maps
  profile.ts          Profile type, initials, tag parsing, validation (mirrored in firestore.rules), privacy + syncDirectory()
  dev-seed.ts          Dev-only sample content written after each Dev sign in reset
  delete-account.ts    Deletes everything a user has (profile, username, handle, library, dungeons they run, their party spots, chats, friendships, collectives), as that user; also used by the dev reset
  authenticator-apps.ts  Authenticator apps the shortcut can open (Android package names via Chrome intent: links; iPhones have no dependable link, so AutoFill instead), remembered choice, code-from-clipboard
  age.ts              13+ only: ageOn (date of birth → age), ageBandFor (13-17 / 18+, the only thing stored), under-13 device flag
  daily-limits.ts     countToday: bumps dailyCounts/{uid}_{name} in the same batch as a friend request / message to a non-friend (rules enforce 50 / 20 a day)
  app-check.ts        Firebase App Check (reCAPTCHA v3), off until NEXT_PUBLIC_RECAPTCHA_SITE_KEY is set; appCheckHeaders for our routes
  legal.ts            TERMS_VERSION (recorded on new profiles), LEGAL_UPDATED, LEGAL_CONTACT_EMAIL / DMCA_AGENT (empty until the owner sets them)
  admins.ts            Admin user ids (Support requests), isAdmin()
  backup-codes.ts      2FA backup codes: make 10 (hashes in recovery/{uid}), count left, redeem via /api/recover
  firebase-config.ts   The public Firebase web config (shared by the browser SDK and server routes)
  server/firebase-admin.ts  Server only: firebase-admin from the FIREBASE_SERVICE_ACCOUNT secret (null when unset)
  two-factor.ts        TOTP 2FA: enroll, remove, sign-in resolver, error messages, dev-account exemption (next dev only)
  firebase.ts          Firebase app/auth/Firestore init (config hardcoded, see Tech stack)
hooks/
  use-auth.ts          Client hook wrapping Firebase's onAuthStateChanged
  use-require-auth.ts  useAuth + redirect to /login when signed out, and to /security/setup when the account has no 2FA (allowWithoutTwoFactor only for setup itself)
  use-handle.ts        Someone's @username by uid (shared live cache of handles/{uid}); usePublicName
  use-profile.ts       Live users/{uid} profile
  use-library.ts       Live library list (characters/npcs/creatures) + dungeon list with each one's system
  use-library-items.ts Live Items library list
  use-maps.ts          Live maps: library, a dungeon's (all for the DM, revealed for others), public by world
  use-public-listing.ts Live public entries of one Browse category (visibility == public, up to 300, sorted client-side, no composite index)
  use-library-lore.ts  Live Lore / Backstories library list
  use-dungeon-counts.ts Live counts per dungeon section for the lobby's accordion headers
  use-open-sections.ts Which accordion sections are open (localStorage per key)
  use-collectives.ts   Live collectives you're in, and one collective
  use-chats.ts         Live conversations (+ unread) and a conversation's messages
  use-inbox.ts         Live inbox, newest first (also drives the header's unread badge)
  use-friendships.ts   Live friendships (accepted + pending, both directions)
  use-highlight.ts     Outline + scroll to the entry named by ?created=
public/               Static assets; sw.js = service worker (shows message notifications, opens the conversation on tap)
firestore.rules        Firestore security rules (deploy: npx firebase-tools deploy --only firestore:rules)
firestore.indexes.json Composite indexes (collectives: members + privacy, for profiles)
firebase.json, .firebaserc  Firebase CLI config (rules only, project chronicon-1cccd)
```

## Documentation directory

There's a `documentation/` folder in the repo root for feature/decision write-ups that are too detailed to keep in this file. **Before answering questions or digging through source for context, check `documentation/appendix.md` first** — it's an index of every file in `documentation/` with a 1–2 sentence description of what each one covers, so the right file can be found without burning tokens scanning the whole directory.

If a new file is added to `documentation/`, add a matching entry to `appendix.md` in the same pass so the index stays accurate.

## Current state

Real, working pieces so far:

- **Landing page** at `app/page.tsx` (see `documentation/branding.md` for the copy/content decisions) — marketing/informational, CTA now actually wired up (see below).
- **Auth**: `/start` (sign up: name, email, password) and `/login` (sign in), both email/password via Firebase Auth. Sign up saves the name to the Auth profile only (the `users/{uid}` profile doc is created on `/welcome`, after 2FA), then `/security/setup` (verify email + authenticator app, before the account is made), then `/welcome` asks for username, D&D experience, city and profile privacy and creates the profile, before the dashboard. Sign in asks for the authenticator code.
- **Navigation structure** (from the user's sketch): Welcome → Sign up / Sign in → **Dashboard**, which links to three section dashboards: **Dungeons** (`/dungeons`: create, join, templates), **Libraries** (`/libraries`: lore, backstories, characters, NPCs, creatures, items) and **Friends** (`/friends`: friends list, search, chat, share). **Profile** (`/profile`: sign out, profile picture, bio, tags) is reached from the initials avatar in the top-right corner of every signed-in page, not from a dashboard tile. The user plans to flesh out each section one at a time; most items are "Coming soon" placeholders for now.
- **Dashboard** (`/dashboard`): "Welcome"/"Welcome back" greeting (new vs. returning is read from Firebase `user.metadata`), the three section tiles, and "On the horizon" cards for the unbuilt features.
- **Collectives** (groups as pages, reached from the Friends page): `/collectives` lists yours and creates one; each has its own page. Each has privacy (Private: members/invited only; Public: listed under Discover, anyone can join), a Party (join, invite friends via inbox, leave, owner removes), a Feed, and Dungeons (DMs add theirs; shows each party). Profiles show someone's public collectives plus mutual ones.
- **Message notifications**: opt-in per device (Lounge, Settings), shown while Chronicon is open; iPhones need it added to the Home Screen. No push when fully closed yet (see `documentation/notifications.md`).
- **Messaging Lounge** (chat): real-time one-to-one messages between friends (`/chat`, chat bubble with unread count in the header, Message on each friend). Unfriending stops new messages.
- **Inbox and friends**: every account has an inbox (`/inbox`, envelope icon with unread count in the header) for messages, friend requests, dungeon invites and collective invites. Friends are found on the Friends page: players with a public profile see a Players list of every other public profile (filter by city and experience), and anyone can Search by name or @username (public profiles only), added with a friend request, and listed on the Friends page where you can message or remove them.
- **Usernames are the public identity**: everyone appears to others as **@username** everywhere (profiles, lists, search, friends, chat, inbox, collectives, parties). Real names are private (only you see yours). Use `PersonName`/`PersonAvatar` to show anyone but the user, and `publicNameFor()` for names written where others will read them; `nameFor()` is the user's own name, for their own view only.
- **Profile** (`/profile`): profile picture (tap the avatar: add/change/remove; shown everywhere you appear, initials otherwise), name, @username, experience, city, email, join date, editable name/username/experience/city/bio/tags/links (Add link: paste any URL, styled by its site with that site's icon and your name there; `lib/links.ts`, `components/social-links.tsx`) (usernames are unique, claimed in `usernames/`), **profile privacy** (Private by default; Public lists you in the `directory` so others can find you with Search on the Friends page), sign out.
- **Rule systems** (see `documentation/game-systems.md`, **read its legal section before adding rules content**): every dungeon, character, NPC and creature is built on **Strict** (5E SRD 5.2, CC BY 4.0, attribution required) or **Creative** (Chronicon's original 2d6 moves system in the PbtA tradition), and only matching-system entities can be used in a dungeon (enforced in `firestore.rules`). The rule system is the only restriction: characters, NPCs, creatures, items and maps from any world type can be added to any dungeon (pickers open on the dungeon's own world, with a world choice).
- **Character / NPC / creature creation**: Libraries → "Create character, NPC or creature" (or a specific library) → full-screen wizard: game system → what you're making → world type → build. Characters also get a **Portrait** step: a 2D headshot builder (`documentation/portraits.md`), shown as a thumbnail in the Characters list and the dungeon party and large on the character's page (Edit portrait). The system decides the mechanics (slots, fields); the world type renames everything era-appropriately, adds world-specific detail questions and suggests names (`lib/worlds.ts`). Players pick a compatible character on a joined dungeon's dashboard; DMs add compatible NPCs/creatures on theirs.
- **Items & gear**: every item has a **kind** (Item, Equipment, Technology, Artifact; any kind fits any dungeon), all built the same way, plus a category from that kind and a rarity (Broken, Poor, Standard, Rare, Legendary, Mythical: grey → red → green → orange → purple → white), shown as a colored label and a glow on its card. A built-in catalog has items per world type × category, fewer at each rarity (6/5/4/3/2/1). Items live in dungeons (wizard + dashboard) and in the Items library (Libraries → Items). See `documentation/items.md`.
- **Lore and Backstories libraries** (`/libraries/lore`, `/libraries/backstories`): reusable entries (title + text + privacy) written once and copied into any dungeon you run ("Add to a dungeon" on the entry's page puts a private copy in that dungeon's Lore or Backstories). Both live in the top-level `lore` collection, told apart by `kind`; see `documentation/firestore-schema.md`.
- **Content safeguards (listed gate)**: Public content only shows publicly once the server has checked it and set `listed: true` (clients can't; any content edit must write `listed: false`; queries for others' public content must include `where("listed", "==", true)`). General/Mature rating, Mature can't be Public. See `documentation/moderation.md` before adding a shareable type or an edit path.
- **Privacy**: everything people create (dungeons, dungeon items, library items, lore, characters, NPCs, creatures) has a Private / Link / Public setting (`lib/visibility.ts`; default private). Link = anyone with the URL can view; Public = also listable for future discovery. Owners change it on the item's page and get a Copy link button; others get a read-only view. See the Privacy section of `documentation/firestore-schema.md`.
- **Dungeon creation**: "Create dungeon" on the Dungeons dashboard goes to a full-screen 9-step wizard at `/dungeons/new` (`components/create-dungeon-wizard.tsx`): name → type (medieval, post-apocalyptic, modern day, future civ, Type II civ; "create new" disabled) → rule system (strict, creative; "create your own system" disabled) → world story (DM only) → what the players know → items (structured: name, category, rarity, description, durability, strength, optional effects/lore; added one at a time into a list, or picked from the built-in catalog, which opens on the dungeon's world type but offers every world's items) → equipment → technology/magic (label depends on type) → sharing (privacy). It writes one `dungeons` doc and lands the DM on that dungeon's dashboard (`app/dungeons/[id]/page.tsx`): editable details, an Items panel, a copyable invite link (`/dungeons/[id]/join` adds the visitor to `players`), the party's characters, and DM-only NPC and creature lists. See `documentation/firestore-schema.md` and `firestore.rules`.

- **Dungeon templates**: Templates on the Dungeons dashboard → Strict or Creative → a ready-made dungeon for each of the five world types (`lib/dungeon-templates/`). Each is complete except for players: story, equipment, magic/tech, 4 catalog items, 2 NPCs, 2 creatures, 3 lore entries, a backstory per NPC, and its story maps (a world map, a couple of regions, a map for every town or place to explore, plus the star system/galaxy for the sci-fi ones; 43 in all, also offered in every map picker under the template's name). Strict ones are structured adventures (level range, floors with encounter difficulty, rests, SRD stat blocks); creative ones are fronts with grim portents, threats and questions for the players. Tapping one creates the whole dungeon (all private) as a **preview** (`draft: true`) and opens its lobby. A preview isn't listed under Your dungeons until the DM edits anything in it or a player joins (`lib/dungeon-draft.ts`; any new edit path in a dungeon must call `keepDungeon()`); picking the same template again reopens it, and untouched previews are deleted after a day.
- **Player visibility**: the DM sees everything; players see only "The story so far" (`playerIntro`, a separate player-facing intro every dungeon and template has), their own character, "What you have" (equipment + revealed items) and "What you know" (revealed lore, backstories, NPCs and creatures; NPCs/creatures as name + description, no stats). The DM's world story and magic/tech live in the master-only `dm/notes` doc (`lib/dungeon-notes.ts`), not on the dungeon doc players can read. Revealing is its own control, separate from privacy: the DM taps **Reveal** / **Hide** on any lore entry, backstory, item, NPC, creature or map (`lib/reveal.ts`, `components/reveal.tsx`; stored as `revealed` + `revealedAt`, only the master can write it). Players see revealed entries newest first, with a "New" tag for 3 days. Privacy (Private/Link/Public) now only governs sharing outside the table (people viewing a shared dungeon they haven't joined see Link/Public entries). In the DM's Story section and Edit setup, each field is labelled "Players see this" or "Only you".
- **Ready-made NPCs and beasts** (`lib/npc-catalog/`): 25 NPCs (innkeeper, merchant, guards, healer, villains…) and 10 beasts, each set up for both rule systems. They load with the name and role that fit the dungeon's world (a medieval innkeeper "Wenna Barlow" is the post-apocalyptic waterhole owner "Mags 'Tapwater' Ruiz"). The lobby's NPC and Creature panels have a "Ready-made…" picker (with a world choice, the dungeon's by default) that adds a copy (`sourceId: "catalog:{id}"`), editable like any other.
- **Dungeon lobby** (`/dungeons/{id}`): for the DM, every part of the dungeon is a collapsible accordion section (header with icon, title, summary and count; tap to open), so the page stays short. Every section has its own add/create and edit (Edit setup for the dungeon itself, Edit on lore, backstories, items, NPCs and creatures) (lore and backstories open a full-screen form, NPCs/creatures the entity wizard, items the inline form); after creating you land back in the lobby with the new entry outlined. Sections are grouped (The world, Who lives here). Below them, one **Lobby** card holds the table: who's joined and their characters, Copy invite link, **Invite friends** (expands to the DM's friends with an Invite button each: a `dungeon-invite` in their inbox, whose Join button opens the join page; friends already in show "Joined"), and "Begin the Adventure" (live play isn't built, so for now it just says so). The DM doesn't pick a character in their own dungeon (no Your character section; "Play here" shows "You're the DM").

- **Browse (public listings)**: `/browse` has a public listing for every kind of thing people make (dungeons, characters, NPCs, creatures, items by kind and rarity, maps, lore, backstories). Anything set to **Public** shows up there with its creator's @username; Link stays unlisted. The bottom of every library page (Items, Maps, Characters, NPCs, Creatures, Lore, Backstories) shows **Player-made …**: other people's public entries of that kind (items filter by kind, so it reads "Player-made equipment" etc.), each with **Save to my library** (a private copy, `lib/library-copy.ts`), after which it can be edited and added to dungeons like your own. Opening someone else's entry offers the same save. New creatable content types should get a category in `lib/public-listings.ts`.

- **Maps** (see `documentation/maps.md`): maps are data drawn as SVG (no uploads) at five scales: city (small), region (medium), world (large), solar system (extra large), galaxy (max); each world type only gets the scales that fit it (no solar systems in medieval). Built-in basic maps per world × scale, a Maps library (Libraries → Maps), and a Maps section in the lobby: Import from library (your maps + templates), Import from public (both from any world type), Delete, and reveal to players with Link/Public.

Still unbuilt: leveling/advancement, equipment and spells on sheets, sharing on the Friends page, session voice logging, stat tracking, the interactive map/fog of war (maps exist; positions, movement and fog don't), and the dice roller.

## Local preview after every change

The user previews changes on their phone over local Wi-Fi. After **every** change:

1. Say whether the dev server needs restarting. Code changes hot-reload, but changes to `next.config.ts`, `.env.local`, or installed packages need a restart. If it needs one, give the command: `npx next dev -H 0.0.0.0`. `allowedDevOrigins` in `next.config.ts` lets the LAN IP load the dev server's JS. `devIndicators: false` hides the floating Next.js "N" badge, which covered the wizards' Back button on phones (errors still show).
2. **Always send the preview links**, pointing at the page that changed:
   - Mac: `http://localhost:3000/<path>`
   - Phone: `http://<LAN IP>:3000/<path>`. Get the LAN IP fresh with `ipconfig getifaddr en0`, because it changes between networks.
   - Off the home Wi-Fi (preferred, private): Tailscale on both the Mac and the phone, same account. Phone URL: `http://<Mac's Tailscale IP>:3000/<path>`; get the IP with `/Applications/Tailscale.app/Contents/MacOS/Tailscale ip -4`. `allowedDevOrigins` already covers `100.*.*.*` and `*.ts.net`.
   - Off the home Wi-Fi (public link): run `cloudflared tunnel --url http://localhost:3000` (installed via Homebrew) and send the random `https://*.trycloudflare.com` URL it prints. It changes every time the tunnel restarts. If the tunnel is already running in its own terminal, get its URL with `curl -s http://127.0.0.1:$(lsof -a -p $(pgrep cloudflared) -iTCP -sTCP:LISTEN -Fn | sed -n "s/^n.*://p")/quicktunnel`. The URL is public, and anyone who opens it can use the Dev sign in button.
3. To get in quickly, use the **Dev sign in** button on `/login` or `/start`. It's dev-only, and its credentials are in the gitignored `.env.local`. Every press resets the account to brand new: it deletes the dev user's profile, library (characters/NPCs/creatures) and dungeons (and their items/NPCs/creatures/party), deletes the Firebase user, and recreates it (as "Dev Adventurer", `@dev_adventurer`, Experienced, Austin TX, **private** profile, so it stays out of the Players list) with a fresh uid, then seeds sample content from `lib/dev-seed.ts`: per rule system, one dungeon (with an item and the matching NPC/creature added), plus one character, NPC and creature in the library (Strict = medieval, Creative = post-apocalyptic), six catalog items in the Items library, one per rarity, a lore entry and a backstory in their libraries, region + world maps in the Maps library, and the world's basic city map in each dungeon. Add to that file when new content types land.

## Navigation convention

Every signed-in screen must have a way back to the main dashboard: `AppPage`/`AppHeader` (wordmark → `/dashboard`) for normal pages, the wordmark in `WizardFrame` for full-screen wizards (pass `onHome` that asks before discarding and leaves via `nav.leave("/dashboard")`). Only `/welcome` has none, on purpose: the dashboard sends you back until it's filled in.

## Mobile conventions

- **Text inputs, textareas and selects must be at least 16px on mobile**: use `text-base md:text-sm`, never plain `text-sm`. iOS Safari zooms the page when a field under 16px is focused, which pushes buttons off screen.

## Notes for future work

- Dungeon fields beyond type/system are free text for now; see the Open questions in `documentation/firestore-schema.md`.
- Voice-to-text will need a decision on approach (Web Speech API vs. a cloud STT service) — document the choice and any API keys/config needed once decided.
- Keep this file updated as real features land, since the stack has some non-default choices (base-ui instead of Radix, hugeicons instead of lucide, a bleeding-edge Next.js version) that are easy to get wrong by assuming defaults.
