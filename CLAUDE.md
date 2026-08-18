# Chronicon

## What this is

Chronicon is a web app for Dungeons & Dragons players and DMs. Planned/target features:

- **Character creation** — players build and manage their characters.
- **Dungeon creation** — DMs build their own dungeons/campaigns.
- **Voice-to-text session logs** — players speak during a session and it gets transcribed into a running log of decisions/events.
- **Player stat tracking** — ongoing tracking of character stats over time.
- **Interactive map with fog of war** — DMs get full control and visibility of the map, including NPC and player positions. Players see a fog-of-war view: areas stay hidden until their character has actually discovered them.
- **Virtual dice roller** — a stretch feature under consideration (e.g. a virtual d20/dice roll tool integrated into the app).

The project is very early — right now it's a fresh scaffold with none of the above built yet (see "Current state" below).

## Tech stack

- **Framework**: Next.js `16.2.6` (App Router), React `19.2.4`, TypeScript, `type: module` in package.json.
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
- **Backend**: **Firebase** is the planned backend (auth, database, etc.) — not yet added to the project as of this writing. When it's wired up, note here how (Firestore vs. RTDB, Firebase Auth providers, hosting, etc.).
- **Path alias**: `@/*` maps to the project root (see `tsconfig.json`), matching the shadcn aliases (`@/components`, `@/components/ui`, `@/lib`, `@/hooks`).
- **Tooling**: ESLint (`eslint-config-next`, flat config in `eslint.config.mjs`), Prettier with `prettier-plugin-tailwindcss` for class sorting (no semicolons, double quotes, tab width 2, print width 80 — see `.prettierrc`).
  - Scripts: `npm run dev`, `build`, `start`, `lint`, `format`, `typecheck`.

## Project structure

```
app/                  Next.js App Router
  layout.tsx          Root layout: fonts, ThemeProvider, page metadata
  page.tsx            Landing page (hero, problem, features, DM/player split, CTA, footer)
  globals.css         Tailwind + shadcn CSS variables
components/
  theme-provider.tsx  next-themes wrapper
  ui/                 shadcn-generated primitives (currently just button.tsx)
lib/
  utils.ts            cn() helper (clsx + tailwind-merge)
hooks/                (empty — for shared React hooks)
public/               Static assets
```

`lib/` and `hooks/` are currently empty aside from placeholders — nothing D&D-specific (characters, dungeons, logs, stats, Firebase config) has been built yet.

## Documentation directory

There's a `documentation/` folder in the repo root for feature/decision write-ups that are too detailed to keep in this file. **Before answering questions or digging through source for context, check `documentation/appendix.md` first** — it's an index of every file in `documentation/` with a 1–2 sentence description of what each one covers, so the right file can be found without burning tokens scanning the whole directory.

If a new file is added to `documentation/`, add a matching entry to `appendix.md` in the same pass so the index stays accurate.

## Current state

The app itself is still a fresh Next.js + shadcn/ui scaffold — no Firebase integration, no data models, no auth, and none of the core D&D features (character builder, dungeon builder, voice-to-text logging, stat tracking, interactive map, dice roller) exist yet. The one real piece of built product so far is the **landing page** at `app/page.tsx` (see `documentation/branding.md` for the copy/content decisions behind it) — it's marketing/informational only, with a "Start your adventure" CTA that links to a `/start` route that doesn't exist yet.

## Notes for future work

- Confirm Firestore vs. Realtime Database once Firebase is added, and document the data model here (characters, dungeons/campaigns, session logs, stats) as it's designed.
- Voice-to-text will need a decision on approach (Web Speech API vs. a cloud STT service) — document the choice and any API keys/config needed once decided.
- Keep this file updated as real features land, since the stack has some non-default choices (base-ui instead of Radix, hugeicons instead of lucide, a bleeding-edge Next.js version) that are easy to get wrong by assuming defaults.
