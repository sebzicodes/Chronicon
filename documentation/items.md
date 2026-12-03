# Items: catalog and rarity

## Rarity

Every item has a `rarity`, from least to most valuable (`lib/rarity.ts`):

| Id | Label | Catalog items per category |
|---|---|---|
| `broken` | Broken | 6 |
| `poor` | Poor | 5 |
| `standard` | Standard | 4 |
| `rare` | Rare | 3 |
| `legendary` | Legendary | 2 |
| `mythical` | Mythical | 1 |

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
