# Branding

This file is the source of truth for Chronicon's brand: voice, tone, messaging, taglines, and value props — and how those translate into marketing copy like the landing page. Use this whenever writing or reviewing anything user-facing that represents the project (landing page, README, social copy, app onboarding text, etc.).

**Status:** A first version of the landing page is live at `app/page.tsx` (the site's `/` route). It now has a real CTA — **"Start your adventure"** — that links to `/start`, even though that route doesn't exist yet (it's the next thing to build) and the product itself isn't built. Treat this as v1: copy can reference getting started, but shouldn't promise specific functionality that doesn't exist.

## Voice & tone

Epic fantasy / immersive. Copy should read like it belongs at the table, not in a generic SaaS pitch deck — think "chronicle," "legend," "campaign," "party," rather than "platform," "solution," "workflow." Confident and a little dramatic, but never so flowery that it obscures what the product actually does. Keep sentences readable; immersive doesn't mean purple prose.

## Audience

Both DMs and players, equally. Messaging needs to speak to two roles at once:

- **Dungeon Masters** — building worlds, running campaigns, managing the table.
- **Players** — building characters, tracking stats, living the story.

Every major piece of copy should make clear which parts serve which role (or both), so neither audience feels like an afterthought.

## Elevator pitch

Chronicon is a companion app for D&D tables: build your characters, build your dungeons, and keep a living record of every session — without a pile of notebooks, spreadsheets, and half-remembered decisions.

## Tagline options

Pick one, or use different ones for different placements (hero vs. meta description vs. social):

- "Every roll. Every choice. Chronicled."
- "Your campaign, remembered."
- "Build your world. Live your story. Never lose the plot."
- "The table's memory, kept for you."

## Why Chronicon (value props)

- **One place, not five** — characters, dungeons, and session history live together instead of scattered across notebooks, spreadsheets, and Discord messages.
- **Built for the table, not just the DM (or just the player)** — most tools pick a side; Chronicon serves both.
- **The story keeps itself** — voice logging means the campaign's history gets captured without anyone having to be the designated note-taker.

## Features (marketing framing)

Each feature below has the plain description (from CLAUDE.md) plus a marketing-facing blurb to draw from.

### Character creation
- **What it is:** Players build and manage their D&D characters.
- **Marketing angle:** Every hero starts somewhere. Build a character that's ready for anything the table throws at them, and keep them close at hand session after session.

### Dungeon creation
- **What it is:** DMs build their own dungeons and campaigns.
- **Marketing angle:** Every legend needs a world to live in. Design the dungeons, encounters, and campaigns your players will talk about for years.

### Voice-to-text session logs
- **What it is:** Players/DMs speak during a session and it's transcribed into a running log of decisions and events.
- **Marketing angle:** Nobody remembers the third side quest six sessions later. Just talk — Chronicon keeps the record, so the story never gets lost.

### Player stat tracking
- **What it is:** Ongoing tracking of character stats over time.
- **Marketing angle:** Watch your character grow. See the journey from level 1 to legend, tracked automatically.

### Interactive map with fog of war
- **What it is:** DMs get a full interactive map with real-time control and visibility of NPC and player positions. Players see the same world through fog of war — areas stay hidden until their character has actually discovered them.
- **Marketing angle:** The map reveals itself the way the story does. DMs always see the whole board; players only see what their characters have found.

### Virtual dice roller (stretch feature, not committed)
- **What it is:** A virtual d20/dice roll tool integrated into the app.
- **Marketing angle:** Skip the fumbling for dice — roll right where you're already tracking the story. (Mark this as "coming soon" / exploratory in any copy until it's actually built — don't overpromise.)

## Visual identity

- **Logo:** Not created yet. Use a placeholder (e.g. a text wordmark reading "Chronicon" in the site's heading font) until a real logo is designed.
- **Color palette:** Decided — use the app's existing shadcn/Tailwind theme as-is (style `base-vega`, base color `mist`, as configured in `components.json` and `app/globals.css`). The landing page should match the product's actual UI colors rather than using a separate marketing palette.
- **Design references:** None. No existing landing page (competitor or otherwise) is being used as a template — the page should have its own original look and feel.
- **Light/dark mode:** Support both. Default to the visitor's OS/browser preference (`prefers-color-scheme`) rather than forcing one — this should reuse the `next-themes` setup already in the app (`components/theme-provider.tsx`), configured for system-preference default rather than a hardcoded default.
- **Screenshots/mockups:** None exist yet — there's no built product UI to show. Until real screenshots exist, the page needs to lean on placeholder art, illustration, or a purely typographic/UI-chrome-free design instead.
- **Typography:** Not yet decided beyond what's already in the app (Geist sans + JetBrains Mono, via `next/font/google` in `app/layout.tsx`) — no separate marketing typography has been chosen.

## Landing page draft

**Implemented in `app/page.tsx`.** This section is now the record of what's actually on the page, not just a draft — update it here whenever the page copy changes, and vice versa.

**Headline:** Your campaign, chronicled.

**Subheadline:** Chronicon helps Dungeon Masters build their worlds and players build their legends — with characters, dungeons, and session logs all kept in one place.

**CTA:** "Start your adventure" — links to `/start` (not built yet; planned as the next page). Appears in the hero and again in a closing CTA section at the bottom of the page.

**Supporting line (hero):** "Chronicon is still being forged — this page is a preview of what's coming."

**Problem section (draft copy):**

- **Heading:** "Every table has had this moment."
- **Body:** "It's session eight, and someone asks what happened to the amulet from session two. Nobody remembers. The DM's notes are scattered across three notebooks and a Discord channel. Everyone's stats live in different apps, or nowhere at all. The campaign is incredible — it's just being held together by memory and sticky notes."
- **Bridge line into features:** "Chronicon exists so the story doesn't depend on someone remembering to write it down."

This section exists specifically to illustrate *why* Chronicon was built — the pain point that justifies the product — before the feature breakdown starts selling the solution.

**FAQ section:** Confirmed include on the page, but no questions/answers drafted yet — needs real content before launch (likely candidates: pricing, platforms, when it launches, is it free — see Open questions below). Don't ship an empty or placeholder FAQ; hold the section out of the page until it has real content.

**No founder/about section.** Decided against including one — the page should stay product-only.

**Page structure (as built):**

1. Hero — badge ("In development"), headline, subheadline, CTA, supporting line
2. Problem section (see draft copy above)
3. Feature breakdown — all 6 features as cards, each tagged by audience (Players / DMs / Both / Exploring)
4. "Built for DMs and players" split section — two columns, one per audience
5. Closing CTA — repeats the "Start your adventure" button before the footer
6. Footer — tagline, copyright, dark-mode-toggle hint

FAQ was intentionally left out of v1 since there's no real Q&A content yet (see Open questions).

**Visual notes on the build:** No illustration or screenshots used — the page is purely typographic, using the app's existing color tokens (`bg-background`, `bg-card`, `bg-muted`, `border-border`, etc.) so it automatically follows the shadcn theme and the system light/dark preference. Headings use the `font-heading` utility (currently mapped to the same JetBrains Mono as the rest of the app).

## Open questions / TODO

- Real logo (currently a text wordmark) and any dedicated marketing typography beyond the app's default fonts.
- `/start` route doesn't exist yet — it's the next thing to build. Also still undecided: what "starting" actually means (account creation? straight into character creation? something else) — this affects whether it needs Firebase auth wired up first.
- FAQ content — section was left out of v1 since there's no real Q&A content yet.
- Pricing/monetization model, if any — not yet decided, don't imply anything about cost in copy until this is settled.
- More features/marketing angles may be added later beyond what's currently drafted — nothing more to add as of this writing.
- SEO/analytics/domain and other technical details for the page haven't been discussed yet — `layout.tsx` has a basic default title/description for now, nothing keyword-driven.

## Link preview (shared links)

When a Chronicon link is shared (iMessage, Discord, Slack, social), the card comes from `app/opengraph-image.tsx`: the landing page's hero image darkened, "Chronicon", **"Archive your campaign."** and a one-line pitch. The title/description it pairs with live in `generateMetadata` in `app/layout.tsx` (`og:*` and `twitter:*`, large-image card). Image URLs must be absolute, so the base URL is `NEXT_PUBLIC_SITE_URL` when set (set it for production), else the request's own host, so previews also work over a Cloudflare tunnel.
