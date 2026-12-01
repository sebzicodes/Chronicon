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
  - **Auth**: email/password only for now (Firebase Auth). `hooks/use-auth.ts` exposes the current user client-side; `/start` signs up, `/login` signs in, `/dashboard` is gated on being signed in.
  - **Database**: **Firestore** (not Realtime Database) — see `documentation/firestore-schema.md` for the collection-by-collection schema, kept in sync with `firestore.rules`.
  - The Firebase web config (`apiKey`, etc.) is hardcoded directly in `lib/firebase.ts`, not env vars — it's a public project identifier, not a secret; access is controlled by Firestore security rules, not by hiding this config.
  - No Firebase CLI project locally (no `firebase.json`/`.firebaserc`) — `firestore.rules` has to be pasted into the Firebase console's Rules tab manually until that's set up.
- **Path alias**: `@/*` maps to the project root (see `tsconfig.json`), matching the shadcn aliases (`@/components`, `@/components/ui`, `@/lib`, `@/hooks`).
- **Tooling**: ESLint (`eslint-config-next`, flat config in `eslint.config.mjs`), Prettier with `prettier-plugin-tailwindcss` for class sorting (no semicolons, double quotes, tab width 2, print width 80 — see `.prettierrc`).
  - Scripts: `npm run dev`, `build`, `start`, `lint`, `format`, `typecheck`.

## Project structure

```
app/                  Next.js App Router
  layout.tsx          Root layout: fonts, ThemeProvider, page metadata
  page.tsx            Landing page (hero, problem, features, DM/player split, CTA, footer)
  start/page.tsx      Sign up (email/password)
  login/page.tsx      Sign in (email/password)
  dashboard/page.tsx  Auth-gated placeholder dashboard; "Your dungeons" list + create flow
  dungeons/[id]/page.tsx  View/edit a single dungeon (name only, for now)
  globals.css         Tailwind + shadcn CSS variables
components/
  theme-provider.tsx        next-themes wrapper
  create-dungeon-dialog.tsx Modal form that writes a new doc to the `dungeons` collection
  ui/                        shadcn-generated primitives (currently just button.tsx)
lib/
  utils.ts            cn() helper (clsx + tailwind-merge)
  firebase.ts          Firebase app/auth/Firestore init (config hardcoded, see Tech stack)
hooks/
  use-auth.ts          Client hook wrapping Firebase's onAuthStateChanged
public/               Static assets
firestore.rules        Firestore security rules (paste into console — no CLI project locally)
```

## Documentation directory

There's a `documentation/` folder in the repo root for feature/decision write-ups that are too detailed to keep in this file. **Before answering questions or digging through source for context, check `documentation/appendix.md` first** — it's an index of every file in `documentation/` with a 1–2 sentence description of what each one covers, so the right file can be found without burning tokens scanning the whole directory.

If a new file is added to `documentation/`, add a matching entry to `appendix.md` in the same pass so the index stays accurate.

## Current state

Real, working pieces so far:

- **Landing page** at `app/page.tsx` (see `documentation/branding.md` for the copy/content decisions) — marketing/informational, CTA now actually wired up (see below).
- **Auth**: `/start` (sign up) and `/login` (sign in), both email/password via Firebase Auth. `/dashboard` is a placeholder page gated on being signed in.
- **Dungeon creation, first slice**: a "Create dungeon" button on the dashboard opens a modal (`components/create-dungeon-dialog.tsx`) that takes just a name and writes it to Firestore's `dungeons` collection with the creator's uid as `master`. The dashboard live-queries and lists the signed-in user's own dungeons by name, each linking to `app/dungeons/[id]/page.tsx`, which shows the dungeon and lets its master edit the name (only field there is, so far). See `documentation/firestore-schema.md` for the schema and `firestore.rules` for access control.

Still unbuilt: character creation, session voice logging, stat tracking, the interactive map/fog of war, the dice roller, and everything about a dungeon beyond its name.

## Notes for future work

- What a dungeon actually needs beyond `name` (description, map, NPCs, encounters) isn't designed yet — see the Open questions in `documentation/firestore-schema.md`.
- Voice-to-text will need a decision on approach (Web Speech API vs. a cloud STT service) — document the choice and any API keys/config needed once decided.
- No Firebase CLI project locally yet (no `firebase.json`) — worth setting up once there's a real deploy workflow, so `firestore.rules` changes don't have to be pasted into the console by hand.
- Keep this file updated as real features land, since the stack has some non-default choices (base-ui instead of Radix, hugeicons instead of lucide, a bleeding-edge Next.js version) that are easy to get wrong by assuming defaults.
