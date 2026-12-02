import { initialsFor } from "@/lib/profile"
import { cn } from "@/lib/utils"

/**
 * Initials in a circle. Stands in for a profile picture until uploads exist.
 */
export function UserAvatar({
  name,
  className,
}: {
  name: string
  className?: string
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground select-none",
        className
      )}
    >
      {initialsFor(name)}
    </span>
  )
}
