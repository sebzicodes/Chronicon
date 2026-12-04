"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef } from "react"
import type { User } from "firebase/auth"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowLeft01Icon,
  BubbleChatIcon,
  Mail01Icon,
  Settings02Icon,
} from "@hugeicons/core-free-icons"

import { MessageNotifier } from "@/components/message-notifier"
import { PublishWatcher } from "@/components/publish-watcher"
import { UserAvatar } from "@/components/user-avatar"
import { useChats } from "@/hooks/use-chats"
import { useInbox } from "@/hooks/use-inbox"
import { useProfile } from "@/hooks/use-profile"
import { useHandle, usePhoto } from "@/hooks/use-handle"
import { backfillHandle, nameFor } from "@/lib/profile"

/**
 * Header for the signed-in app. The wordmark goes to the main dashboard, an
 * optional back link sits beside it, and the avatar in the top-right corner
 * opens the profile; on your own profile it becomes a gear for Settings.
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
  // On your own profile (and in Settings) the avatar becomes a gear.
  const pathname = usePathname()
  const onOwnProfile = pathname === "/profile" || pathname === "/settings"
  // Accounts from before handles existed get theirs written once.
  const handle = useHandle(user.uid)
  const myPhoto = usePhoto(user.uid)
  const backfilled = useRef(false)
  useEffect(() => {
    if (handle !== null || !profile?.username || backfilled.current) return
    backfilled.current = true
    backfillHandle(user.uid, profile).catch(() => {})
  }, [handle, profile, user.uid])
  const unread = useInbox(user.uid)?.messages.filter((m) => !m.read).length ?? 0
  const chats = useChats(user.uid)?.chats
  const unreadChats = chats?.filter((c) => c.unread).length ?? 0

  return (
    <header className="border-b border-border">
      <MessageNotifier uid={user.uid} chats={chats} />
      <PublishWatcher uid={user.uid} />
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
        <div className="flex items-center gap-2">
          <HeaderIcon
            href="/chat"
            label="Messaging Lounge"
            icon={BubbleChatIcon}
            count={unreadChats}
          />
          <Link
            href="/inbox"
            aria-label={unread > 0 ? `Inbox, ${unread} unread` : "Inbox"}
            className="relative flex size-9 items-center justify-center rounded-full text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <HugeiconsIcon icon={Mail01Icon} className="size-5" />
            {unread > 0 ? (
              <span className="absolute -top-0.5 -right-0.5 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                {unread > 9 ? "9+" : unread}
              </span>
            ) : null}
          </Link>
          {onOwnProfile ? (
            <Link
              href="/settings"
              aria-label="Settings"
              aria-current={pathname === "/settings" ? "page" : undefined}
              className="flex size-9 items-center justify-center rounded-full text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:bg-muted aria-[current=page]:text-foreground"
            >
              <HugeiconsIcon icon={Settings02Icon} className="size-5" />
            </Link>
          ) : (
            <Link
              href="/profile"
              aria-label={`Your profile (${name})`}
              className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <UserAvatar name={profile?.username || name} src={myPhoto} />
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}

function HeaderIcon({
  href,
  label,
  icon,
  count,
}: {
  href: string
  label: string
  icon: typeof Mail01Icon
  count: number
}) {
  return (
    <Link
      href={href}
      aria-label={count > 0 ? `${label}, ${count} unread` : label}
      className="relative flex size-9 items-center justify-center rounded-full text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <HugeiconsIcon icon={icon} className="size-5" />
      {count > 0 ? (
        <span className="absolute -top-0.5 -right-0.5 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
          {count > 9 ? "9+" : count}
        </span>
      ) : null}
    </Link>
  )
}
