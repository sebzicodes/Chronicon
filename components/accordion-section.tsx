"use client"

import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"
import { ArrowDown01Icon } from "@hugeicons/core-free-icons"

import { cn } from "@/lib/utils"

/**
 * One collapsible part of the dungeon lobby: a header row (icon, title,
 * short summary or count, chevron) that opens and closes the body.
 * Controlled by the parent so it can open sections from the URL.
 */
export function AccordionSection({
  id,
  icon,
  title,
  summary,
  count,
  open,
  onToggle,
  children,
}: {
  id: string
  icon: IconSvgElement
  title: string
  /** Short text under the title, e.g. "3 players joined". */
  summary?: string
  /** Shown on the right; undefined while loading, hidden when null. */
  count?: number | null
  open: boolean
  onToggle: () => void
  children: React.ReactNode
}) {
  const bodyId = `${id}-body`
  return (
    <section
      id={id}
      className="scroll-mt-6 rounded-xl border border-border bg-card text-card-foreground"
    >
      <h2>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={onToggle}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3.5 text-left transition-colors outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 sm:px-5"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted">
            <HugeiconsIcon icon={icon} className="size-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-heading text-base font-semibold">
              {title}
            </span>
            {summary ? (
              <span className="block truncate text-xs font-normal text-muted-foreground">
                {summary}
              </span>
            ) : null}
          </span>
          {count === null ? null : (
            <span className="font-heading text-sm font-semibold text-muted-foreground tabular-nums">
              {count ?? "–"}
            </span>
          )}
          <HugeiconsIcon
            icon={ArrowDown01Icon}
            className={cn(
              "size-4 shrink-0 text-muted-foreground transition-transform",
              open && "rotate-180"
            )}
          />
        </button>
      </h2>
      {open ? (
        <div id={bodyId} className="border-t border-border px-4 py-4 sm:px-5">
          {children}
        </div>
      ) : null}
    </section>
  )
}
