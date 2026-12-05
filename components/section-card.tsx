import Link from "next/link"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"

import { accentClass, type Accent } from "@/lib/accents"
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
  accent,
}: {
  icon: IconSvgElement
  title: string
  body: string
  href?: string
  meta?: string
  large?: boolean
  /** Section color (lib/accents.ts); brand orange when omitted. */
  accent?: Accent
}) {
  const content = (
    <>
      <div className="flex items-center justify-between gap-2">
        <div
          className={cn(
            "flex items-center justify-center rounded-lg",
            href ? "sec-icon" : "bg-muted text-muted-foreground",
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
      <div className="rounded-xl border border-dashed border-border p-5 opacity-75">
        {content}
      </div>
    )
  }

  return (
    <Link
      href={href}
      className={cn(
        "group sec-card relative overflow-hidden rounded-xl border border-border bg-card text-card-foreground",
        accentClass(accent),
        large ? "p-6 pt-7" : "p-5 pt-6"
      )}
    >
      <span aria-hidden className="sec-bar absolute inset-x-0 top-0 h-1" />
      {large ? (
        <HugeiconsIcon
          icon={icon}
          aria-hidden
          className="pointer-events-none absolute -right-5 -bottom-6 size-32 rotate-[-12deg] opacity-[0.08] transition-transform duration-300 group-hover:rotate-[-4deg]"
          style={{ color: "var(--sec-ink)" }}
        />
      ) : null}
      <div className="relative">{content}</div>
    </Link>
  )
}
