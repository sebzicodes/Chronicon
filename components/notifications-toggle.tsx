"use client"

import { useState, useSyncExternalStore } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { Notification03Icon } from "@hugeicons/core-free-icons"

import { Button } from "@/components/ui/button"
import {
  disableNotifications,
  enableNotifications,
  notificationStatus,
  type NotificationStatus,
} from "@/lib/notifications"

/**
 * Opt-in switch for message notifications on this device, with a plain
 * explanation when the browser can't or won't show them.
 */
export function NotificationsToggle({ uid }: { uid: string }) {
  // Permission and storage only exist in the browser: null on the server
  // (and during hydration), the live value after. `tick` re-reads it after
  // a toggle.
  const [, setTick] = useState(0)
  const status = useSyncExternalStore<NotificationStatus | null>(
    noop,
    () => notificationStatus(uid),
    () => null
  )
  const [busy, setBusy] = useState(false)

  const note: Record<NotificationStatus, string> = {
    on: "On for this device. New messages pop up while Chronicon is open, even in the background.",
    off: "Get a notification when a friend messages you (while Chronicon is open on this device).",
    "needs-home-screen":
      "On iPhone and iPad, add Chronicon to your Home Screen first: tap Share, then Add to Home Screen, and open it from there.",
    denied:
      "Notifications are blocked for Chronicon. Allow them in your browser or phone settings, then come back.",
    unsupported: "This browser can't show notifications.",
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-sm font-medium">
          <HugeiconsIcon icon={Notification03Icon} className="size-4" />
          Message notifications
        </span>
        {status === "on" || status === "off" ? (
          <Button
            size="sm"
            variant={status === "on" ? "outline" : "default"}
            disabled={busy}
            onClick={async () => {
              setBusy(true)
              try {
                if (status === "on") disableNotifications(uid)
                else await enableNotifications(uid)
              } finally {
                setTick((t) => t + 1)
                setBusy(false)
              }
            }}
          >
            {busy ? "…" : status === "on" ? "Turn off" : "Turn on"}
          </Button>
        ) : null}
      </div>
      {status ? (
        <p className="text-xs text-muted-foreground">{note[status]}</p>
      ) : null}
    </div>
  )
}

function noop() {
  return () => {}
}
