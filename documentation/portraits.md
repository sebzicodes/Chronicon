# Character portraits

Characters have a headshot built from layered parts, like a 2D character creator. A portrait is **data, not an image**: a choice per part plus a handful of colors, drawn as SVG. No uploads, no storage, and it scales from a 48px list thumbnail to a full card.

## Where it lives

- **Data**: `sheet.portrait` on the character (library `characters/{id}`, and every copy of the sheet: party spots in dungeons). Keeping it on the sheet means no rule changes (sheets are free-form maps in `firestore.rules`) and party copies pick it up through `setPartyCharacter` / `syncPartyCharacter`.
- **Model**: `lib/portrait.ts`: the part lists (face, ears, eyes, brows, nose, mouth, hair, facial hair, marks, horns, headwear, eyewear, outfit, background), the color keys with their swatches, `DEFAULT_PORTRAIT`, `readPortrait()` (unknown ids fall back to the default, colors must be `#rrggbb`), `sheetPortrait(sheet)` and `randomPortrait()`.
- **Drawing**: `components/portrait.tsx`: `Portrait` draws one in a 200×200 viewBox, back to front (background, hood back, hair back, neck and outfit, ears, head, marks, beard, eyes and brows, nose, mouth, mustache, hair front, horns, eyewear, headwear). Left-side parts are drawn once and mirrored. `zoom` crops to the head or face. `PortraitThumb` frames one (or shows a silhouette when there's none).
- **Editor**: `components/portrait-builder.tsx`: live preview, Randomize, Start over, a tab per group of parts with every option drawn as a small preview, and swatches plus a custom color picker for each color.

## In the app

- The character wizard has a **Portrait** step after Name (characters only; NPCs and creatures don't have one yet). Templates start from the default.
- A character's page shows the portrait large, with **Edit portrait** (opens the edit wizard on that step: `/libraries/characters/{id}/edit?step=portrait`).
- Thumbnails: the Characters library list and the dungeon party (the DM's list and Your character).

## Moderation

A portrait holds no user text (ids and hex colors only), so `lib/moderation/extract.ts` skips the `portrait` key.

## Adding a part or option

Add the id to the list in `lib/portrait.ts`, draw it in `components/portrait.tsx` (centered on x = 100; eyes at y ≈ 97, mouth at y ≈ 124), and it shows up in the builder automatically. Old portraits keep working: unknown or missing values fall back to the default.
