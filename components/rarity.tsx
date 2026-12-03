import { readRarity, rarityLabel } from "@/lib/rarity"
import { cn } from "@/lib/utils"

/**
 * Classes for a card showing an item: a soft glow (and border) in its
 * rarity's color. Styles live in app/globals.css.
 */
export function rarityGlowClass(value: unknown) {
  return `rarity-${readRarity(value)} rarity-glow`
}

/** Small colored label with an item's rarity. */
export function RarityTag({
  value,
  className,
}: {
  value: unknown
  className?: string
}) {
  return (
    <span
      className={cn(
        `rarity-${readRarity(value)} rarity-tag`,
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium",
        className
      )}
    >
      <span
        aria-hidden
        className="size-1.5 rounded-full bg-(--rarity) shadow-[0_0_4px_var(--rarity)]"
      />
      {rarityLabel(value)}
    </span>
  )
}
