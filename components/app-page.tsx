"use client"

import type { User } from "firebase/auth"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { AppHeader } from "@/components/app-header"
import { useRequireAuth } from "@/hooks/use-require-auth"
import { accentClass, type Accent } from "@/lib/accents"
import { cn } from "@/lib/utils"

/**
 * Shell for auth-gated pages: redirects signed-out visitors, shows a loading
 * state until auth resolves, then renders the header and the page body.
 * `accent` is the section's color (the one its tile has, lib/accents.ts):
 * a strip under the header and a soft glow behind the top of the page, and
 * the color every card and PageTitle icon on the page inherits.
 */
export function AppPage({
  back,
  accent,
  children,
}: {
  back?: { href: string; label: string }
  accent?: Accent
  children: (user: User) => React.ReactNode
}) {
  const { user, loading } = useRequireAuth()

  if (loading || !user) {
    return (
      <div className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">
        Loading…
      </div>
    )
  }

  return (
    <div className={cn("isolate flex min-h-svh flex-col", accentClass(accent))}>
      <AppHeader user={user} back={back} />
      <div className="relative flex flex-1 flex-col">
        {accent ? <PageAccent /> : null}
        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12">
          {children(user)}
        </main>
      </div>
    </div>
  )
}

/**
 * The section color at the top of a page: a thin strip under the header and
 * a glow fading down behind the title. Place inside a `relative` box.
 */
export function PageAccent() {
  return (
    <>
      <div aria-hidden className="sec-bar absolute inset-x-0 top-0 h-0.5" />
      <div
        aria-hidden
        className="page-glow pointer-events-none absolute inset-x-0 top-0 -z-10 h-80"
      />
    </>
  )
}

/**
 * A page's heading. With `icon`, the section's icon sits beside it in the
 * page's accent color (AppPage `accent`).
 */
export function PageTitle({
  title,
  description,
  icon,
}: {
  title: string
  description?: string
  icon?: IconSvgElement
}) {
  return (
    <section className={cn(icon && "flex items-start gap-4")}>
      {icon ? (
        <span className="sec-icon sec-card flex size-12 shrink-0 items-center justify-center rounded-xl border border-border sm:size-14">
          <HugeiconsIcon icon={icon} className="size-6 sm:size-7" />
        </span>
      ) : null}
      <div className="min-w-0">
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-balance">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 text-muted-foreground">{description}</p>
        ) : null}
      </div>
    </section>
  )
}
