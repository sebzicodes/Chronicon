"use client"

import { useEffect, useState } from "react"
import { doc, onSnapshot, updateDoc } from "firebase/firestore"

import { Tag } from "@/components/form-fields"
import { Button } from "@/components/ui/button"
import { db } from "@/lib/firebase"
import { checkText, publicBlockMessage } from "@/lib/moderation/filter"
import {
  RATINGS,
  readModeration,
  readRating,
  type Moderation,
  type Rating,
} from "@/lib/moderation/publishing"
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
  rating,
  onRatingChange,
}: {
  value: Visibility
  onChange: (value: Visibility) => void
  disabled?: boolean
  /** Shown under the description, e.g. who else sees private dungeons. */
  extraNote?: string
  /**
   * General / Mature (lib/moderation/publishing.ts), shown when given.
   * Mature can't be Public, so picking it moves Public to Link.
   */
  rating?: Rating
  onRatingChange?: (rating: Rating) => void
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
            disabled={disabled || (v.id === "public" && rating === "mature")}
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
        {value === "public"
          ? " Public things are checked first: anything with restricted words stays out of Browse."
          : ""}
        {extraNote ? ` ${extraNote}` : ""}
      </p>
      {rating && onRatingChange ? (
        <RatingPicker
          value={rating}
          disabled={disabled}
          onChange={(next) => {
            // Leave Public first: Mature + Public isn't allowed.
            if (next === "mature" && value === "public") onChange("link")
            onRatingChange(next)
          }}
        />
      ) : null}
    </div>
  )
}

/** General / Mature, under the privacy choice. */
export function RatingPicker({
  value,
  onChange,
  disabled,
}: {
  value: Rating
  onChange: (value: Rating) => void
  disabled?: boolean
}) {
  const selected = RATINGS.find((r) => r.id === value)!
  return (
    <div className="flex flex-col gap-1.5 pt-1">
      <p className="text-xs font-medium">Rating</p>
      <div
        role="radiogroup"
        aria-label="Rating"
        className="grid grid-cols-2 gap-1 rounded-lg border border-border p-1"
      >
        {RATINGS.map((r) => (
          <button
            key={r.id}
            type="button"
            role="radio"
            aria-checked={r.id === value}
            disabled={disabled}
            onClick={() => onChange(r.id)}
            className={cn(
              "rounded-md px-2 py-1 text-sm transition-colors disabled:opacity-50",
              r.id === value
                ? "bg-primary text-primary-foreground"
                : "hover:bg-muted"
            )}
          >
            {r.label}
          </button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">{selected.description}</p>
    </div>
  )
}

type LiveState = {
  path: string
  listed: boolean
  moderation: Moderation | null
  rating: Rating
}

/** A document's listed / moderation / rating, live (owner's view). */
function useModerationState(path: string | undefined) {
  const [state, setState] = useState<LiveState | null>(null)
  useEffect(() => {
    if (!path) return
    return onSnapshot(
      doc(db, path),
      (snap) =>
        setState({
          path,
          listed: snap.get("listed") === true,
          moderation: readModeration(snap.get("moderation")),
          rating: readRating(snap.get("rating")),
        }),
      () => {}
    )
  }, [path])
  return state?.path === path ? state : null
}

/**
 * Instant warning while choosing Public: the same word filter the server
 * runs (lib/moderation/filter.ts), so people know before saving. The server
 * check is what actually counts.
 */
export function PublicWordsWarning({
  visibility,
  text,
}: {
  visibility: string
  text: string
}) {
  if (visibility !== "public") return null
  const message = publicBlockMessage(checkText(text))
  return message ? (
    <p className="text-xs text-destructive" role="alert">
      {message}
    </p>
  ) : null
}

/** PublishStatus for a doc read live by its path (e.g. a collective). */
export function ListedStatus({
  docPath,
  visibility,
}: {
  docPath: string
  visibility: string
}) {
  const live = useModerationState(docPath)
  return live ? (
    <PublishStatus
      visibility={visibility}
      listed={live.listed}
      moderation={live.moderation}
    />
  ) : null
}

/**
 * For the owner of something set to Public: whether it's listed (shown in
 * Browse and Player-made), still being checked, or held back and why.
 */
export function PublishStatus({
  visibility,
  listed,
  moderation,
}: {
  visibility: string
  listed: boolean
  moderation: Moderation | null
}) {
  if (visibility !== "public") return null
  if (listed)
    return (
      <p className="text-xs text-muted-foreground" role="status">
        ✓ Checked and listed publicly.
      </p>
    )
  const refused =
    moderation &&
    ["restricted", "flagged", "removed"].includes(moderation.status)
  if (!refused)
    return (
      <p className="text-xs text-muted-foreground" role="status">
        Checking… It shows up publicly once it passes.
      </p>
    )
  const message =
    moderation.status === "removed"
      ? "A moderator removed this from public view."
      : moderation.hold
        ? "This was reported and is hidden until a moderator looks at it."
        : moderation.reasons.includes("mature")
          ? "Mature content can't be Public yet. Keep it Private or share it by Link."
          : moderation.status === "flagged"
            ? `Not listed: it contains hateful language (${moderation.reasons.join(", ")}). Edit it to list it.`
            : `Not listed: it contains restricted words (${moderation.reasons.join(", ")}). Edit them out to list it, or keep it Private or share it by Link.`
  return (
    <p className="text-xs text-destructive" role="status">
      {message}
    </p>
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
  docPath,
  withRating = false,
}: {
  value: Visibility
  onChange: (value: Visibility) => Promise<void>
  /** Path to share, e.g. /libraries/characters/abc. */
  shareUrl: string
  extraNote?: string
  /**
   * The Firestore doc (e.g. "items/abc"): shows whether it's listed publicly
   * and, with `withRating`, the General / Mature choice.
   */
  docPath?: string
  withRating?: boolean
}) {
  const live = useModerationState(docPath)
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
        rating={withRating && live ? live.rating : undefined}
        onRatingChange={
          withRating && docPath
            ? (rating) => {
                // A rating change is a content change: it unlists until
                // it's checked again (firestore.rules).
                updateDoc(doc(db, docPath), { rating, listed: false }).catch(
                  (err) =>
                    setError(
                      err instanceof Error ? err.message : "Couldn't save."
                    )
                )
              }
            : undefined
        }
      />
      {live ? (
        <PublishStatus
          visibility={value}
          listed={live.listed}
          moderation={live.moderation}
        />
      ) : null}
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
