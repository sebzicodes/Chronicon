import Link from "next/link"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"

import { cn } from "@/lib/utils"

/**
 * A tile for one section or feature. With `href` it's a link; without one it
 * renders as a dashed "Coming soon" placeholder.
 */
export function SectionCard({
  icon,
  title,
  body,
  href,
  meta,
  large = false,
}: {
  icon: IconSvgElement
  title: string
  body: string
  href?: string
  meta?: string
  large?: boolean
}) {
  const content = (
    <>
      <div className="flex items-center justify-between gap-2">
        <div
          className={cn(
            "flex items-center justify-center rounded-lg bg-muted",
            large ? "size-11" : "size-9"
          )}
        >
          <HugeiconsIcon icon={icon} className={large ? "size-6" : "size-5"} />
        </div>
        {href ? (
          <HugeiconsIcon
            icon={ArrowRight01Icon}
            className="size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5"
          />
        ) : (
          <span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
            Coming soon
          </span>
        )}
      </div>
      <h2
        className={cn(
          "mt-4 font-heading font-semibold",
          large ? "text-xl" : "text-base"
        )}
      >
        {title}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">{body}</p>
      {meta ? (
        <p className="mt-3 text-xs font-medium text-muted-foreground">{meta}</p>
      ) : null}
    </>
  )

  if (!href) {
    return (
      <div className="rounded-xl border border-dashed border-border p-5">
        {content}
      </div>
    )
  }

  return (
    <Link
      href={href}
      className={cn(
        "group rounded-xl border border-border bg-card text-card-foreground transition-colors hover:bg-muted/50",
        large ? "p-6" : "p-5"
      )}
    >
      {content}
    </Link>
  )
}
