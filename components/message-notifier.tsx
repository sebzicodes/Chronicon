"use client"

import { usePathname } from "next/navigation"
import { useEffect, useRef } from "react"

import type { Chat } from "@/lib/chat"
import { notificationStatus, showNotification } from "@/lib/notifications"

/**
 * Shows a notification for each new message while Chronicon is open, if the
 * user turned notifications on (lib/notifications.ts). Skips the
 * conversation they're looking at. Rendered by the header, so it runs on
 * every signed-in page. Renders nothing.
 */
export function MessageNotifier({
  uid,
  chats,
}: {
  uid: string
  chats: Chat[] | undefined
}) {
  const pathname = usePathname()
  // Last message time seen per conversation; the first load only records.
  const seen = useRef<Map<string, number> | null>(null)

  useEffect(() => {
    if (!chats) return
    const first = seen.current === null
    const known = seen.current ?? new Map<string, number>()
    seen.current = known
    for (const chat of chats) {
      const at = chat.updatedAt?.toMillis() ?? 0
      const before = known.get(chat.id)
      known.set(chat.id, at)
      if (first || (before !== undefined && at <= before)) continue
      if (!chat.unread || chat.lastFrom === uid) continue
      const viewing =
        pathname === `/chat/${chat.uid}` &&
        document.visibilityState === "visible"
      if (viewing || notificationStatus(uid) !== "on") continue
      const text = chat.lastText.replace(/\s+/g, " ").trim()
      void showNotification(chat.name, {
        body: text.length > 120 ? `${text.slice(0, 120)}…` : text,
        url: `/chat/${chat.uid}`,
        tag: `chat-${chat.id}`,
      }).catch(() => {})
    }
  }, [chats, uid, pathname])

  return null
}
