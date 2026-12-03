"use client"

import { useState, type FormEvent } from "react"

import { textareaClass } from "@/components/form-fields"
import { Button } from "@/components/ui/button"
import { MESSAGE_MAX, sendToInbox } from "@/lib/inbox"

/** A small "write a message" box that sends to someone's inbox. */
export function ComposeMessage({
  from,
  to,
  onDone,
}: {
  from: { uid: string; name: string }
  to: { uid: string; name: string }
  onDone: () => void
}) {
  const [text, setText] = useState("")
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!text.trim()) return
    setSending(true)
    setError(null)
    try {
      await sendToInbox(from, to.uid, { type: "message", text })
      onDone()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't send.")
      setSending(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-2">
      <textarea
        autoFocus
        aria-label={`Message to ${to.name}`}
        placeholder={`Message ${to.name}…`}
        maxLength={MESSAGE_MAX}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className={`${textareaClass} min-h-24`}
      />
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={sending || !text.trim()}>
          {sending ? "Sending…" : "Send"}
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={onDone}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
