import Link from "next/link"

import { cn } from "@/lib/utils"

/** Wraps a person's avatar/name so tapping it opens their profile. */
export function ProfileLink({
  uid,
  children,
  className,
}: {
  uid: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <Link
      href={`/players/${uid}`}
      className={cn(
        "flex min-w-0 items-center gap-3 rounded-md hover:underline",
        className
      )}
    >
      {children}
    </Link>
  )
}
