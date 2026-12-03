# Items: catalog and rarity

## Rarity

Every item has a `rarity`, from least to most valuable (`lib/rarity.ts`):

| Id | Label | Color | Catalog items per category |
|---|---|---|---|
| `broken` | Broken | Grey | 6 |
| `poor` | Poor | Red | 5 |
| `standard` | Standard | Green | 4 |
| `rare` | Rare | Orange | 3 |
| `legendary` | Legendary | Purple | 2 |
| `mythical` | Mythical | White | 1 |

**Display:** wherever an item is shown (dungeon item lists, the catalog, players' shared items, the Items library and an item's own page), its card gets a soft glow and border in its rarity color, and a colored `RarityTag` label. Both come from `components/rarity.tsx` (`rarityGlowClass()`, `RarityTag`); the colors are CSS variables in `app/globals.css` (`.rarity-{id}`, `.rarity-glow`, `.rarity-tag`), with darker label text in light mode and a silver halo so Mythical's white glow shows on a white page. Because the border carries the rarity color, use a ring (not a border color) for selected/editing states on item cards.

Items saved before rarity existed read as `standard`. Ids are stored, so they must stay stable; the list is mirrored in `firestore.rules`.

## Categories

`lib/items.ts`: Weapons, Armor, Consumables, Tools & gear, Relics, plus Other (only for hand-made items; the catalog doesn't use it). Missing = `other`.

## Built-in catalog

`lib/item-catalog/` holds one file per world type (`medieval.ts`, `post-apocalyptic.ts`, `modern-day.ts`, `future-civ.ts`, `type-2-civ.ts`). Each has, for every category except Other, items at each rarity: the rarer, the fewer (6/5/4/3/2/1 = 21 per category, 105 per world, 525 total). The tuple types in `lib/item-catalog/types.ts` make TypeScript reject a tier with the wrong count.

- Entries are `[name, description, effects?]`. **Durability and strength are derived** in `lib/item-catalog/index.ts` from a per-category base, a per-rarity multiplier and a small stable per-name jitter, so stats stay consistent. For consumables, durability is the number of uses.
- Catalog item ids are `{world}.{category}.{rarity}.{index}`; they're only used in the UI (copies don't store them), so reordering entries is safe.
- `catalogFor(world)` returns a world's items, sorted by category then rarity.
- **All text is original.** Follow the legal section in `documentation/game-systems.md`: no names from other franchises, no copied text.

**Using it:** `components/item-catalog-picker.tsx` browses one world (or lets the user pick one) by category and rarity. `ItemsEditor` shows it behind **Add from catalog** when given `catalog={{ world }}` (the dungeon wizard's items step and the dungeon dashboard's Items panel). Adding creates a private copy that the DM can then edit.

## Items library

Libraries → Items (`/libraries/items`) holds the user's own items, made by hand or copied from the catalog (any world). Each has its own Private / Link / Public setting, changed on the item's page (`/libraries/items/{id}`), which also has a Copy link button and **Add to a dungeon** (a private copy into a dungeon the user runs). Schema and rules: the `items` section of `documentation/firestore-schema.md`.
