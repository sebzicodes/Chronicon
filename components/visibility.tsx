"use client"

import { useState } from "react"

import { Tag } from "@/components/form-fields"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  VISIBILITIES,
  visibilityLabel,
  type Visibility,
} from "@/lib/visibility"

/** Players who joined always see the dungeon, whatever its setting. */
export const DUNGEON_VISIBILITY_NOTE =
  "Players who join with your invite link can always see it."

/** Dungeon content is only ever visible to people who can see the dungeon. */
export const ITEM_VISIBILITY_NOTE =
  "Privacy is about sharing outside your table. To show an item to your players, use Reveal."

/** Three-way Private / Link / Public switch with the chosen one explained. */
export function VisibilityPicker({
  value,
  onChange,
  disabled,
  extraNote,
}: {
  value: Visibility
  onChange: (value: Visibility) => void
  disabled?: boolean
  /** Shown under the description, e.g. who else sees private dungeons. */
  extraNote?: string
}) {
  const selected = VISIBILITIES.find((v) => v.id === value)!
  return (
    <div className="flex flex-col gap-2">
      <div
        role="radiogroup"
        aria-label="Who can see this"
        className="grid grid-cols-3 gap-1 rounded-lg border border-border p-1"
      >
        {VISIBILITIES.map((v) => (
          <button
            key={v.id}
            type="button"
            role="radio"
            aria-checked={v.id === value}
            disabled={disabled}
            onClick={() => onChange(v.id)}
            className={cn(
              "rounded-md px-2 py-1.5 text-sm transition-colors disabled:opacity-50",
              v.id === value
                ? "bg-primary text-primary-foreground"
                : "hover:bg-muted"
            )}
          >
            {v.label}
          </button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        {selected.description}
        {extraNote ? ` ${extraNote}` : ""}
      </p>
    </div>
  )
}

/**
 * Owner's control on a saved thing's page: the picker (saves on change) and
 * a Copy link button once it's shared.
 */
export function VisibilityControl({
  value,
  onChange,
  shareUrl,
  extraNote,
}: {
  value: Visibility
  onChange: (value: Visibility) => Promise<void>
  /** Path to share, e.g. /libraries/characters/abc. */
  shareUrl: string
  extraNote?: string
}) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  async function change(next: Visibility) {
    if (next === value) return
    setSaving(true)
    setError(null)
    try {
      await onChange(next)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
    } finally {
      setSaving(false)
    }
  }

  async function copy() {
    const link = `${window.location.origin}${shareUrl}`
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt("Copy this link:", link)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium">Who can see this</p>
      <VisibilityPicker
        value={value}
        onChange={change}
        disabled={saving}
        extraNote={extraNote}
      />
      {value !== "private" ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="self-start"
          onClick={copy}
        >
          {copied ? "Link copied!" : "Copy link"}
        </Button>
      ) : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  )
}

export function VisibilityTag({ value }: { value: unknown }) {
  return <Tag>{visibilityLabel(value)}</Tag>
}
