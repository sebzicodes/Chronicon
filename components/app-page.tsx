"use client"

import type { User } from "firebase/auth"

import { AppHeader } from "@/components/app-header"
import { useRequireAuth } from "@/hooks/use-require-auth"

/**
 * Shell for auth-gated pages: redirects signed-out visitors, shows a loading
 * state until auth resolves, then renders the header and the page body.
 */
export function AppPage({
  back,
  children,
}: {
  back?: { href: string; label: string }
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
    <div className="flex min-h-svh flex-col">
      <AppHeader user={user} back={back} />
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12">
        {children(user)}
      </main>
    </div>
  )
}

export function PageTitle({
  title,
  description,
}: {
  title: string
  description?: string
}) {
  return (
    <section>
      <h1 className="font-heading text-3xl font-semibold tracking-tight text-balance">
        {title}
      </h1>
      {description ? (
        <p className="mt-2 text-muted-foreground">{description}</p>
      ) : null}
    </section>
  )
}
