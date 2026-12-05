# Items: catalog and rarity

## Rarity

Every item has a `rarity`, from least to most valuable (`lib/rarity.ts`):

| Id          | Label     | Color  | Catalog items per category |
| ----------- | --------- | ------ | -------------------------- |
| `broken`    | Broken    | Grey   | 6                          |
| `poor`      | Poor      | Red    | 5                          |
| `standard`  | Standard  | Green  | 4                          |
| `rare`      | Rare      | Orange | 3                          |
| `legendary` | Legendary | Purple | 2                          |
| `mythical`  | Mythical  | White  | 1                          |

**Display:** wherever an item is shown (dungeon item lists, the catalog, players' shared items, the Items library and an item's own page), its card gets a soft glow and border in its rarity color, and a colored `RarityTag` label. Both come from `components/rarity.tsx` (`rarityGlowClass()`, `RarityTag`); the colors are CSS variables in `app/globals.css` (`.rarity-{id}`, `.rarity-glow`, `.rarity-tag`), with darker label text in light mode and a silver halo so Mythical's white glow shows on a white page. Because the border carries the rarity color, use a ring (not a border color) for selected/editing states on item cards.

Items saved before rarity existed read as `standard`. Ids are stored, so they must stay stable; the list is mirrored in `firestore.rules`.

## Kinds and categories

Every item has a **kind** (`lib/items.ts`, `ITEM_KINDS`). All four kinds are built the same way: same form (`components/items-editor.tsx`), same fields, rarity and catalog. The kind decides which categories it offers and a few labels:

| Kind         | What it is                                                                                                                                                               | Categories                                            |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| `item`       | Everything else                                                                                                                                                          | Consumables, Tools & gear, Materials, Treasure, Other |
| `equipment`  | Anything a character equips                                                                                                                                              | Weapons, Armor, Clothing, Accessories                 |
| `technology` | Man-made tech. Allowed in every dungeon, medieval included (items have no rule system, so a DM can bring in anything from any world; the medieval catalog just has none) | Devices, Cybernetics, Vehicles                        |
| `artifact`   | Relics and rare things that matter to the story                                                                                                                          | Relics, Heirlooms                                     |

- Labels per kind (`itemFieldLabels`): Equipment's strength reads "Strength (damage or protection)", Technology's "Power", consumables' durability "Uses". An artifact's lore field is **required** and reads "Story significance" (it's DM-facing: players don't see it).
- Items saved before kinds existed have none; `readItemKind` derives it from the category (weapons/armor → equipment, relics → artifact, else item).
- The lobby section and the Items library list have tabs (All / Items / Equipment / Technology / Artifacts, with counts); the form's Kind follows the tab. Players' "What you have" groups revealed items by kind.
- Ids are stored and mirrored in `firestore.rules` (`validItemTags`).

The dungeon's free-text `equipment` field is now labelled **Gear for sale** (what can be bought or found), so it doesn't clash with the Equipment kind.

## Built-in catalog

`lib/item-catalog/` holds one file per world type (`medieval.ts`, `post-apocalyptic.ts`, `modern-day.ts`, `future-civ.ts`, `type-2-civ.ts`). Each has, for every category except Other, items at each rarity: the rarer, the fewer (6/5/4/3/2/1 = 21 per category, 105 per world, 525 total). The tuple types in `lib/item-catalog/types.ts` make TypeScript reject a tier with the wrong count.

- Entries are `[name, description, effects?]`. **Durability and strength are derived** in `lib/item-catalog/index.ts` from a per-category base, a per-rarity multiplier and a small stable per-name jitter, so stats stay consistent. For consumables, durability is the number of uses.
- The world files are written in five source sections (weapons, armor, consumables, tools, relics; `CatalogSection`). `placeSection()` puts each where it belongs: weapons/armor → Equipment, relics → Artifacts (Relics), consumables → Items, and tools → Items (Tools & gear) in medieval but **Technology → Devices** everywhere else (phones, datapads, scanners).
- Catalog item ids are `{world}.{section}.{rarity}.{index}`; they're only used in the UI (copies don't store them), so reordering entries is safe.
- `catalogFor(world)` returns a world's items, sorted by category then rarity.
- **All text is original.** Follow the legal section in `documentation/game-systems.md`: no names from other franchises, no copied text.

**Using it:** `components/item-catalog-picker.tsx` browses one world (or lets the user pick one) by category and rarity. `ItemsEditor` shows it behind **Add from catalog** when given `catalog={{ world }}` (the dungeon wizard's items step and the dungeon dashboard's Items panel). Adding creates a private copy that the DM can then edit.

## Items library

Libraries → Items (`/libraries/items`) holds the user's own items, made by hand or copied from the catalog (any world). Each has its own Private / Link / Public setting, changed on the item's page (`/libraries/items/{id}`), which also has a Copy link button and **Add to a dungeon** (a private copy into a dungeon the user runs). Schema and rules: the `items` section of `documentation/firestore-schema.md`.
