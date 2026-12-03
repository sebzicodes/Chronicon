# Game Systems (Rule Modes)

Chronicon supports two rule systems. Every dungeon, character, NPC and creature is built on exactly one, stored as `system` on its doc. **A character, NPC or creature can only be used in a dungeon running the same system.** Custom systems ("Create your own system") are planned and shown disabled.

| id | Label | Engine | Feel |
|---|---|---|---|
| `strict` | Strict | 5E SRD | Crunchy and by-the-numbers: six abilities, classes, levels, proficiency, AC, challenge ratings. |
| `creative` | Creative | 2d6 moves | Story first: 2d6 + stat, 10+ / 7–9 / 6-, playbooks and moves, light threat sheets. |

Code: `lib/systems.ts` (ids, labels, attribution), `lib/srd5.ts` (strict data + math), `lib/narrative.ts` (creative data), `components/entity-builders/` (the wizard steps per kind × system), `components/sheet-view.tsx` (read-only sheets).

## Game system × world type

Creation follows this flow (from the user's sketch): **game system → player character / NPC / creature → world type → build**.

- The **system** decides the mechanics: which slots and input fields exist, the math, and what's stored in `sheet`. Stored ids (`wizard`, `dwarf`, `vanguard`, `might`…) are the same in every world.
- The **world type** (the same five as dungeon types: medieval, post-apocalyptic, modern day, future civilization, Type II civilization) only changes **names and extras**, via `lib/worlds.ts`:
  - Step names: Species / Class / Background become e.g. Strain / Trade / Before (post-apocalyptic), Bloodline / Calling / Background (modern day), Gene-line / Specialization / Service record (future), Form / Discipline / Origin (Type II).
  - Every species, class, background and playbook gets an era-appropriate name and blurb (a Wizard is an Archivist, Hermeticist, Technomancer or Savant). Strict options show the SRD name alongside ("SRD: Dwarf") when renamed.
  - Some skills, creature types and the Spirit stat are renamed (Arcana → Old Tech / Occult / Technology / Stellar Science; Construct → Machine; Spirit → Omen / Psi / Resonance). `moveText()` rewrites "+Spirit" in move text to match.
  - A **world details** step near the end asks world-specific questions (homeland/faith/heirloom; settlement/mutations/prized scrap; day job/city/secret; homeworld/augmentations/allegiance; origin habitat/form/allegiance), with different prompts for NPCs and creatures. Stored in `details`.
  - **Suggest a name** generates a world-appropriate name.
- Medieval uses the base SRD / creative names. Entities made before world types have no `world` and display with medieval names.
- **Compatibility:** the system must match a dungeon's (hard rule, enforced in Firestore rules). World type is soft: same-world entities are listed first in dungeon pickers, others are labeled with their world. Creating from a dungeon presets both its system and its world.
- Routes: `/libraries/new` asks everything; `/libraries/{characters|npcs|creatures}/new` presets the kind; `?system=&world=&dungeon=` presets the rest.

## Where the system is used

- **Dungeon wizard** (`/dungeons/new`): the old story/balanced/calculated "Gameplay" step became the "Rule system" step. The system can't change after creation. Dungeons made before this have no `system`; their master gets a one-time "Choose a rule system" card on the dashboard.
- **Dungeon templates** (`lib/dungeon-templates.ts`): one complete dungeon per world type for each system (story, items, NPCs, creatures, lore, backstories), created in one tap from Templates on the Dungeons dashboard. Strict templates are written as structured adventures (level range, floors with easy/medium/hard encounters, rest rules) and only refer to SRD concepts generically ("use a CR 4–5 monstrosity"), never named non-SRD monsters. Creative templates are fronts (want + grim portents) and questions to ask the players. All names and text are original; same legal rules as below.
- **Ready-made NPCs and beasts** (`lib/npc-catalog/`): 25 NPCs and 10 beasts, each defined once with a Strict stat block (SRD sizes, types, CRs; attacks worded "Weapon" so they fit any era) and a Creative threat (harm/armor/damage within the caps, tags from `THREAT_TAGS`), plus a name and role per world type. `entityCatalog(kind, system, world)` returns them ready to copy into a dungeon. All names and text are original.
- **Libraries** (`/libraries/characters|npcs|creatures`): the creation wizard's first step picks the system, which decides every later step:
  - Strict character: species → class → background (+2/+1 or +1/+1/+1) → ability scores (standard array, 27-point buy, or rolled) → skills → details (level, alignment, AC, backstory) → review. HP and AC are calculated.
  - Strict NPC/creature: a stat block: size/type/alignment → AC/HP/speed/CR (proficiency bonus and XP derived) → ability scores → traits and actions → description → review.
  - Creative character: playbook → stats (+2, +1, +1, 0, -1) → 2 playbook moves → look/drive/bonds → review.
  - Creative NPC/creature: a "threat": role and want (NPC) or instinct (creature) → harm it takes, armor, harm it deals → tags → DM moves → description → review.
- **Compatibility**: a library entity's page lists compatible dungeons (joined ones for characters, ones you run for NPCs/creatures). On a dungeon's dashboard, the NPC/creature pickers and a player's "Your character" picker only offer matching-system entities, and "New …" links open the wizard with the system locked. `firestore.rules` enforces the match server-side.

## Legal basis (read before adding rules content)

*Not legal advice. Have a lawyer review this before a commercial launch.*

### Strict: System Reference Document 5.2 (CC BY 4.0)

Wizards of the Coast released the SRD 5.2 (and the older SRD 5.1) under **Creative Commons Attribution 4.0**. That lets a commercial product copy, adapt and build on SRD content as long as it gives attribution.

- **Attribution is required.** The exact statement is `SRD_ATTRIBUTION` in `lib/systems.ts`. It's shown on the system pickers when Strict is selected, under every strict sheet, and on the public `/licenses` page (linked from the landing footer). Keep it verbatim.
- **SRD content only.** Everything in `lib/srd5.ts` is in the SRD 5.2: the 9 species, 12 classes (hit dice, saves, skill lists), the 4 SRD backgrounds, 18 skills, standard array and point buy, proficiency by level, CR → XP/proficiency, creature types, sizes, alignments. **Never add** non-SRD content: other backgrounds, species or subclasses, named monsters outside the SRD (e.g. beholder, mind flayer, displacer beast), named settings, characters or gods (e.g. Forgotten Realms), or text copied from the Player's Handbook / Monster Manual.
- **Our own words.** Short descriptions (species traits, class blurbs) are paraphrased rather than copied. That isn't legally required for SRD text, but it keeps the line clear.
- **No trademarks.** CC BY grants no trademark rights. Don't use "Dungeons & Dragons", "D&D", the ampersand logo or other WotC marks as a product or feature name, and don't imply endorsement. Describe strict mode as "5E SRD" or "fifth edition compatible". The `/licenses` page carries a non-affiliation note.
  - ⚠️ Existing copy outside this feature still names D&D (the site `<meta>` description in `app/layout.tsx`, `documentation/branding.md`). Saying who the product is *for* is generally treated as nominative fair use, but it's the riskiest wording in the app. Consider "fifth edition" or "tabletop RPG" before launch.

### World-type names

Renaming SRD options is allowed (CC BY permits adaptation; attribution still applies). All world names, blurbs, prompts and name lists in `lib/worlds.ts` are original. **Never** use names owned by other franchises (e.g. Netrunner, Pathfinder, Jedi, Vault Dweller, Road Warrior, Hulk, Ghostrunner); generic words (Templar, Psion, Titan) are fine.

### Creative: Chronicon's own 2d6 system

Inspired by games **Powered by the Apocalypse** (PbtA), the family started by *Apocalypse World* (Vincent and Meguey Baker).

- **Mechanics aren't copyrightable** (US: 17 U.S.C. §102(b), *Baker v. Selden*). "Roll 2d6 + stat; 10+ full success, 7–9 success with a cost, 6- the GM makes a move", playbooks, moves, harm and bonds as *concepts* are free to use. The Bakers have also long said openly that anyone may build PbtA games without asking.
- **Expression is copyrightable.** So every stat name (Might, Finesse, Wits, Heart, Spirit), move name and text, playbook (Vanguard, Shadow, Sage, Mystic, Envoy, Wanderer) and threat tag in `lib/narrative.ts` is original. **Never copy** Apocalypse World's stat names (Cool, Hard, Hot, Sharp, Weird), move names or wording ("act under fire", "go aggro", "read a sitch", "open your brain"…), playbooks (Battlebabe, Brainer…), or text from other PbtA games. *Dungeon World* is CC BY 3.0, so its text *could* be used with attribution, but we don't, to keep this system clean.
- **Naming.** In-app, the mode is "Creative · 2d6 moves". "Powered by the Apocalypse" appears only descriptively ("inspired by…") on `/licenses`, with a non-affiliation note. Don't brand the mode itself as PbtA or Apocalypse World.

## Open questions / next steps

- Editing (`/libraries/{kind}/{id}/edit`, the same wizard pre-filled) can change the world but not the system or kind. Editing a character re-syncs its party copies in joined dungeons; NPC/creature copies in dungeons are **snapshots** and don't follow edits (the rules only allow creating them).
- Strict sheets don't cover equipment, spells, feats, subclasses or leveling up. Those need SRD-only data added to `lib/srd5.ts` (all of it is in the SRD 5.2).
- Creative mode has no advancement (XP, new moves), and harm isn't tracked live in play yet.
- Dice roller: strict uses d20 + modifiers and assorted damage dice; creative is always 2d6 + stat. A future roller can read the sheet for modifiers.
- "Create your own system" is shown disabled.
- Strict species *trait* text is still the base wording (e.g. a Heavyworlder "senses stone"); world-specific trait wording is a possible follow-up.
