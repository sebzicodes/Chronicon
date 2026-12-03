"use client"

import { useState } from "react"

import { cn } from "@/lib/utils"

// Inputs are text-base on mobile so iOS Safari doesn't zoom on focus.
export const inputClass =
  "h-9 w-full min-w-0 rounded-md border border-border bg-background px-3 text-base outline-none md:text-sm focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

export const selectClass = inputClass

export const textareaClass =
  "min-h-28 w-full rounded-md border border-border bg-background px-3 py-2 text-base outline-none md:text-sm focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

export function Field({
  label,
  htmlFor,
  hint,
  children,
  className,
}: {
  label: string
  htmlFor?: string
  hint?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  )
}

/**
 * Whole-number input that only reports valid values. The text can be empty
 * or out of range while typing; it snaps back to the last valid value on
 * blur.
 */
export function NumberInput({
  id,
  value,
  min,
  max,
  onChange,
  ariaLabel,
}: {
  id?: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
  ariaLabel?: string
}) {
  const [text, setText] = useState(String(value))
  return (
    <input
      id={id}
      aria-label={ariaLabel}
      type="text"
      inputMode="numeric"
      value={text}
      onChange={(event) => {
        const next = event.target.value
        setText(next)
        if (/^-?\d+$/.test(next.trim())) {
          const number = Number(next.trim())
          if (number >= min && number <= max) onChange(number)
        }
      }}
      onBlur={() => setText(String(value))}
      className={inputClass}
    />
  )
}

export type Choice = {
  id: string
  label: string
  description?: string
  meta?: string
  disabled?: boolean
}

/** Big tappable radio cards, one per option. */
export function OptionList({
  options,
  selected,
  onSelect,
}: {
  options: Choice[]
  selected: string | null
  onSelect: (id: string) => void
}) {
  return (
    <div role="radiogroup" className="flex flex-col gap-2">
      {options.map((option) => {
        const isSelected = option.id === selected
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={option.disabled}
            onClick={() => onSelect(option.id)}
            className={cn(
              "flex flex-col items-start gap-1 rounded-lg border px-4 py-3 text-left text-sm transition-colors",
              isSelected
                ? "border-primary bg-primary/10"
                : "border-border hover:bg-muted",
              option.disabled &&
                "cursor-not-allowed border-dashed opacity-50 hover:bg-transparent"
            )}
          >
            <span className="flex w-full items-baseline justify-between gap-2">
              <span className="font-medium">{option.label}</span>
              {option.meta ? (
                <span className="text-xs text-muted-foreground">
                  {option.meta}
                </span>
              ) : null}
            </span>
            {option.description ? (
              <span className="text-xs text-muted-foreground">
                {option.description}
              </span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}

/** Toggleable chips for picking several options (up to `max`). */
export function ChipPicker({
  options,
  selected,
  onChange,
  max,
  locked = [],
}: {
  options: { id: string; label: string }[]
  selected: string[]
  onChange: (next: string[]) => void
  max?: number
  /** Shown as selected but can't be toggled (e.g. granted elsewhere). */
  locked?: string[]
}) {
  const full = max !== undefined && selected.length >= max
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const isLocked = locked.includes(option.id)
        const isSelected = isLocked || selected.includes(option.id)
        const disabled = isLocked || (!isSelected && full)
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={isSelected}
            disabled={disabled}
            onClick={() =>
              onChange(
                isSelected
                  ? selected.filter((id) => id !== option.id)
                  : [...selected, option.id]
              )
            }
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm transition-colors",
              isSelected
                ? "border-primary bg-primary/10"
                : "border-border hover:bg-muted",
              disabled && !isSelected && "opacity-40",
              isLocked && "cursor-default"
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

export function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">
      {children}
    </span>
  )
}
