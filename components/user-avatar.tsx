import { initialsFor } from "@/lib/profile"
import { cn } from "@/lib/utils"

/**
 * A person's avatar: their profile picture when they have one (`src`, a
 * small JPEG data URL from handles/{uid}), else their initials in a circle.
 */
export function UserAvatar({
  name,
  src,
  className,
}: {
  name: string
  src?: string | null
  className?: string
}) {
  const classes = cn(
    "flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary text-sm font-semibold text-primary-foreground select-none",
    className
  )
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- a small data URL
      <img
        src={src}
        alt=""
        aria-hidden="true"
        className={cn(classes, "object-cover")}
      />
    )
  }
  return (
    <span aria-hidden="true" className={classes}>
      {initialsFor(name)}
    </span>
  )
}
