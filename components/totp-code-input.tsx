"use client"

import { inputClass } from "@/components/form-fields"
import { cn } from "@/lib/utils"

/** A 6-digit authenticator code field (numeric keypad, autofill on iOS). */
export function TotpCodeInput({
  id = "totp-code",
  value,
  onChange,
  autoFocus = true,
}: {
  id?: string
  value: string
  onChange: (value: string) => void
  autoFocus?: boolean
}) {
  return (
    <input
      id={id}
      inputMode="numeric"
      autoComplete="one-time-code"
      pattern="[0-9]*"
      maxLength={6}
      autoFocus={autoFocus}
      required
      value={value}
      onChange={(event) => onChange(event.target.value.replace(/\D/g, ""))}
      placeholder="123456"
      className={cn(
        inputClass,
        "text-center font-mono text-lg tracking-[0.4em]"
      )}
    />
  )
}
