"use client"

import { useState } from "react"
import type { Timestamp } from "firebase/firestore"
import { HugeiconsIcon } from "@hugeicons/react"
import { ViewIcon, ViewOffSlashIcon } from "@hugeicons/core-free-icons"

import { Button } from "@/components/ui/button"
import { isNewReveal, setRevealed, type RevealableSub } from "@/lib/reveal"
import { cn } from "@/lib/utils"

/** DM's Reveal / Hide toggle for one dungeon entry. */
export function RevealButton({
  dungeonId,
  sub,
  id,
  revealed,
}: {
  dungeonId: string
  sub: RevealableSub
  id: string
  revealed: boolean
}) {
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  return (
    <Button
      type="button"
      size="sm"
      variant={revealed ? "outline" : "default"}
      disabled={busy}
      title={revealed ? "Hide from your players" : "Show to your players"}
      onClick={() => {
        setBusy(true)
        setFailed(false)
        setRevealed(dungeonId, sub, id, !revealed)
          .catch(() => setFailed(true))
          .finally(() => setBusy(false))
      }}
    >
      <HugeiconsIcon
        icon={revealed ? ViewOffSlashIcon : ViewIcon}
        data-icon="inline-start"
      />
      {failed ? "Try again" : revealed ? "Hide" : "Reveal"}
    </Button>
  )
}

/** "Revealed" / "Hidden" label for the DM's lists. */
export function RevealTag({ revealed }: { revealed: boolean }) {
  return (
    <span
      className={cn(
        "rounded-full border px-2 py-0.5 text-xs",
        revealed
          ? "border-primary/60 bg-primary/10 text-foreground"
          : "border-border text-muted-foreground"
      )}
    >
      {revealed ? "Revealed to players" : "Hidden from players"}
    </span>
  )
}

/** Players' "New" tag on something revealed in the last few days. */
export function NewRevealTag({ revealedAt }: { revealedAt: Timestamp | null }) {
  if (!isNewReveal(revealedAt)) return null
  return (
    <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold tracking-wide text-primary-foreground uppercase">
      New
    </span>
  )
}
