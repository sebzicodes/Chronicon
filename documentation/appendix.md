# Documentation Appendix

This is the index for everything in `documentation/`. Check here first before searching the codebase for context on a feature, decision, or subsystem — the goal is to answer questions from this directory instead of re-deriving things from scratch every time.

## How this works

- Every file added to `documentation/` gets one entry below: a link to the file plus a 1–2 sentence summary of what it contains.
- When a new documentation file is added (or an existing one is renamed/removed), update this list in the same pass — an out-of-date appendix defeats the point.
- Keep summaries short and scannable; the goal is "do I need to open this file," not a full recap of its contents.

## Files

- [Branding](./branding.md) — Chronicon's brand voice, tone, taglines, value props, and visual identity, plus a working landing page draft (hero copy, feature blurbs, page structure). Read this before writing or updating any user-facing copy (landing page, README, social, onboarding).
- [Mission](./mission.md) — Chronicon's overall mission statement and guiding principles (shared across roles). Read this when deciding whether a feature or design choice belongs in the product.
- [Mission — For Players](./mission-players.md) — What Chronicon specifically hopes to achieve for players. Read this when working on player-facing features (character sheets, stat tracking, session logs from a player's POV).
- [Mission — For Dungeon Masters](./mission-dm.md) — What Chronicon specifically hopes to achieve for DMs. Read this when working on DM-facing features (dungeon/campaign building, session continuity, prep tools).
- [Game Systems](./game-systems.md) — The two rule systems (Strict = 5E SRD, Creative = original 2d6 moves), how world types rename options and add details on top, what each wizard step builds, how compatibility with dungeons works, and the legal basis (CC BY attribution, what content may and may not be added). Read before adding or changing any rules content.
- [Items](./items.md) — Item rarity levels (Broken → Mythical), categories, and the built-in item catalog per world type (how it's structured, how counts are enforced, how stats are derived). Read before adding catalog items or changing rarity.
- [Maps](./maps.md) — How maps work: data + seed drawn as SVG (no uploads), the five scales and which world types get which, marker kinds, the built-in and template maps, and where maps live (Maps library, dungeon lobby). Read before touching maps or the future fog-of-war map.
- [Character portraits](./portraits.md) — The 2D headshot builder for characters: portraits stored as data on the sheet (`sheet.portrait`), drawn as layered SVG, the builder, and how to add a new part or option.
- [Two-factor authentication](./two-factor.md) — Required authenticator-app (TOTP) 2FA: sign-up/sign-in flows, the `useRequireAuth` gate, the dev-account exemption, lost-phone handling, and the one-time Firebase setup (Identity Platform upgrade + enabling TOTP). Read before touching auth.
- [Message notifications](./notifications.md) — Opt-in message notifications: how they work without a server (header watcher + service worker), the iPhone Home Screen requirement, and what real push when the app is closed would need.
- [Content safeguards](./moderation.md) — How Public content is kept kid-safe without AI: the word filter (lists, whole-word rules, allowlist, tests), the server-only "listed" gate and publish route, ratings, reports, blocking, the admin console, teen protections, limits and the CSAM procedure. Read before touching anything public, reports or moderation.
- [Policies](./policies.md) — The terms, privacy policy and community guidelines pages: where they live, how acceptance is recorded at sign-up, and what the owner still has to do (contact address, DMCA agent, legal review).
- [Firestore Schema](./firestore-schema.md) — The actual Firestore data model: collections, fields, and the access rules in `firestore.rules`. Read this before adding or changing anything that reads/writes Firestore.

<!--
Entry template:
- [File Title](./filename.md) — One to two sentences describing what's in this file and when to open it.
-->
