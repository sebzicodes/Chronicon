import { Tag } from "@/components/form-fields"
import { rarityLabel } from "@/lib/rarity"

/** Small label with an item's rarity. */
export function RarityTag({ value }: { value: unknown }) {
  return <Tag>{rarityLabel(value)}</Tag>
}
