"use client"

import { useState, type FormEvent } from "react"

import { Field, inputClass, textareaClass } from "@/components/form-fields"
import { Button } from "@/components/ui/button"
import {
  COLLECTIVE_DESCRIPTION_MAX,
  COLLECTIVE_NAME_MAX,
  validateCollective,
} from "@/lib/collectives"

/** Name + description form, for creating or editing a collective. */
export function CollectiveForm({
  initial = { name: "", description: "" },
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial?: { name: string; description: string }
  submitLabel: string
  onSubmit: (fields: { name: string; description: string }) => Promise<void>
  onCancel?: () => void
}) {
  const [name, setName] = useState(initial.name)
  const [description, setDescription] = useState(initial.description)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    const problem = validateCollective({ name, description })
    if (problem) {
      setError(problem)
      return
    }
    setSaving(true)
    setError(null)
    try {
      await onSubmit({ name, description })
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save.")
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <Field label="Name" htmlFor="collective-name">
        <input
          id="collective-name"
          maxLength={COLLECTIVE_NAME_MAX}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="The Thursday Night Table"
          className={inputClass}
        />
      </Field>
      <Field
        label="Description"
        htmlFor="collective-description"
        hint="Who you are, what you play, when you meet."
      >
        <textarea
          id="collective-description"
          maxLength={COLLECTIVE_DESCRIPTION_MAX}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className={textareaClass}
        />
      </Field>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <div className="flex gap-2">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : submitLabel}
        </Button>
        {onCancel ? (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
      </div>
    </form>
  )
}
