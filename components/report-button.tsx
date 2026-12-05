"use client"

import { useState } from "react"

import { textareaClass } from "@/components/form-fields"
import { Button } from "@/components/ui/button"
import { callApi } from "@/lib/api"
import {
  REPORT_REASONS,
  type ReportKind,
  type ReportReason,
} from "@/lib/moderation/reports"
import { cn } from "@/lib/utils"

/**
 * "Report" for something someone else made (POST /api/reports): pick a
 * reason, optionally say more. Reports from 3 people hide it until a
 * moderator looks (1 for a child's safety). See documentation/moderation.md.
 */
export function ReportButton({
  kind,
  path,
  label = "Report",
  className,
}: {
  kind: ReportKind
  /** Firestore path of the thing, e.g. "items/abc". */
  path: string
  label?: string
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState<ReportReason | null>(null)
  const [note, setNote] = useState("")
  const [state, setState] = useState<
    "idle" | "sending" | "sent" | "hidden" | { error: string }
  >("idle")

  if (state === "sent" || state === "hidden")
    return (
      <p
        className={cn("text-xs text-muted-foreground", className)}
        role="status"
      >
        Thanks for reporting it. A moderator will take a look
        {state === "hidden" ? "; it's hidden until then." : "."}
      </p>
    )

  if (!open)
    return (
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className={cn("self-start text-muted-foreground", className)}
        onClick={() => setOpen(true)}
      >
        {label}
      </Button>
    )

  async function send() {
    if (!reason) return
    setState("sending")
    try {
      const result = await callApi<{ hidden: boolean }>("/api/reports", {
        kind,
        path,
        reason,
        note: note.trim(),
      })
      setState(result.hidden ? "hidden" : "sent")
    } catch (err) {
      setState({
        error: err instanceof Error ? err.message : "Couldn't send it.",
      })
    }
  }

  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-lg border border-border bg-card p-3",
        className
      )}
    >
      <p className="text-sm font-medium">What&apos;s wrong with it?</p>
      <div
        className="flex flex-wrap gap-2"
        role="radiogroup"
        aria-label="Reason"
      >
        {REPORT_REASONS.map((r) => (
          <button
            key={r.id}
            type="button"
            role="radio"
            aria-checked={reason === r.id}
            onClick={() => setReason(r.id)}
            className={cn(
              "rounded-full border px-3 py-1 text-sm",
              reason === r.id
                ? "border-primary bg-primary/10"
                : "border-border hover:bg-muted"
            )}
          >
            {r.label}
          </button>
        ))}
      </div>
      <textarea
        value={note}
        maxLength={500}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Anything else we should know? (optional)"
        aria-label="More details"
        className={cn(textareaClass, "min-h-16")}
      />
      {typeof state === "object" ? (
        <p className="text-xs text-destructive">{state.error}</p>
      ) : null}
      <div className="flex gap-2">
        <Button
          type="button"
          size="sm"
          disabled={!reason || state === "sending"}
          onClick={send}
        >
          {state === "sending" ? "Sending…" : "Send report"}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => setOpen(false)}
        >
          Cancel
        </Button>
      </div>
    </div>
  )
}
