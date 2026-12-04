import {
  Castle01Icon,
  MapsIcon,
  MaskTheaterIcon,
  MonsterIcon,
  Package01Icon,
  QuillWrite01Icon,
  Scroll01Icon,
  Sword01Icon,
} from "@hugeicons/core-free-icons"

import type { PublicCategoryId } from "@/lib/public-listings"

/** Icon for each Browse category (same as the matching library tile). */
export const BROWSE_ICONS: Record<PublicCategoryId, typeof Castle01Icon> = {
  dungeons: Castle01Icon,
  characters: Sword01Icon,
  npcs: MaskTheaterIcon,
  creatures: MonsterIcon,
  items: Package01Icon,
  maps: MapsIcon,
  lore: Scroll01Icon,
  backstories: QuillWrite01Icon,
}
