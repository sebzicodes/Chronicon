"use client"

import Link from "next/link"
import type { User } from "firebase/auth"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons"

import { UserAvatar } from "@/components/user-avatar"
import { useProfile } from "@/hooks/use-profile"
import { nameFor } from "@/lib/profile"

/**
 * Header for the signed-in app. The wordmark goes to the main dashboard, an
 * optional back link sits beside it, and the avatar in the top-right corner
 * opens the profile.
 */
export function AppHeader({
  user,
  back,
}: {
  user: User
  back?: { href: string; label: string }
}) {
  // Read the profile so a name change shows in the avatar straight away.
  const { profile } = useProfile(user.uid)
  const name = nameFor(user, profile ?? undefined)

  return (
    <header className="border-b border-border">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/dashboard"
            className="font-heading text-lg font-semibold tracking-tight"
          >
            Chronicon
          </Link>
          {back ? (
            <Link
              href={back.href}
              className="flex min-w-0 items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
              <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" />
              <span className="truncate">{back.label}</span>
            </Link>
          ) : null}
        </div>
        <Link
          href="/profile"
          aria-label={`Your profile (${name})`}
          className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <UserAvatar name={name} />
        </Link>
      </div>
    </header>
  )
}
