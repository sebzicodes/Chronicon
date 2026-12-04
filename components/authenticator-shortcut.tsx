"use client"

import { useState, useSyncExternalStore } from "react"

import { detectDevice, type Device } from "@/components/authenticator-help"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  AUTHENTICATOR_APPS,
  androidOpenUrl,
  codeFromText,
  rememberAuthenticator,
  rememberedAuthenticator,
  type AuthenticatorApp,
} from "@/lib/authenticator-apps"
import { cn } from "@/lib/utils"

function noop() {
  return () => {}
}

/**
 * Shortcuts next to a 2FA code box, so getting the code doesn't mean
 * leaving the app to hunt for it:
 * - Android: "Open {your authenticator}" (picked once, remembered on this
 *   device; see lib/authenticator-apps.ts), then "Paste code" on return.
 * - iPhone / Mac: "Show my code" focuses the box, where AutoFill offers the
 *   code from Passwords above the keyboard.
 * - Everywhere: "Paste code" reads a copied code from the clipboard.
 */
export function AuthenticatorShortcut({
  inputId,
  onCode,
}: {
  /** The code box, focused by "Show my code". */
  inputId: string
  onCode: (code: string) => void
}) {
  // Browser-only facts: null while rendering on the server.
  const device = useSyncExternalStore<Device | null>(
    noop,
    detectDevice,
    () => null
  )
  const stored = useSyncExternalStore<string | null>(
    noop,
    () => rememberedAuthenticator()?.id ?? "",
    () => null
  )
  const canPaste = useSyncExternalStore(
    noop,
    () => typeof navigator.clipboard?.readText === "function",
    () => false
  )
  // undefined = go by what's stored; null = choosing again.
  const [chosen, setChosen] = useState<AuthenticatorApp | null | undefined>(
    undefined
  )
  const [pasteError, setPasteError] = useState<string | null>(null)

  if (!device) return null
  const app =
    chosen === undefined
      ? (AUTHENTICATOR_APPS.find((a) => a.id === stored) ?? null)
      : chosen

  async function paste() {
    setPasteError(null)
    try {
      const code = codeFromText(await navigator.clipboard.readText())
      if (code) onCode(code)
      else setPasteError("No 6-digit code copied. Copy it in your app first.")
    } catch {
      setPasteError("Couldn't read what you copied. Type the code instead.")
    }
  }

  const pasteButton = canPaste ? (
    <Button type="button" variant="outline" onClick={paste}>
      Paste code
    </Button>
  ) : null

  return (
    <div className="flex flex-col gap-2">
      {device === "android" ? (
        app ? (
          <>
            <div className="grid grid-cols-2 gap-2">
              <a
                href={androidOpenUrl(app)}
                className={cn(buttonVariants(), !pasteButton && "col-span-2")}
              >
                Open {app.label}
              </a>
              {pasteButton}
            </div>
            <p className="text-xs text-muted-foreground">
              Tap the Chronicon code there to copy it, come back, and tap Paste
              code.{" "}
              <button
                type="button"
                onClick={() => setChosen(null)}
                className="text-primary underline-offset-4 hover:underline"
              >
                Use a different app
              </button>
            </p>
          </>
        ) : (
          <div className="flex flex-col gap-2 rounded-lg border border-border p-3">
            <p className="text-sm font-medium">Which app has your code?</p>
            <p className="text-xs text-muted-foreground">
              Pick it once and this phone remembers, so next time it&apos;s one
              tap to open.
            </p>
            <div className="flex flex-wrap gap-2">
              {AUTHENTICATOR_APPS.map((a) => (
                <a
                  key={a.id}
                  href={androidOpenUrl(a)}
                  onClick={() => {
                    rememberAuthenticator(a.id)
                    setChosen(a)
                  }}
                  className="rounded-full border border-border px-3 py-1.5 text-sm hover:bg-muted"
                >
                  {a.label}
                </a>
              ))}
            </div>
            {pasteButton ? (
              <div className="flex items-center gap-2 pt-1">
                {pasteButton}
                <span className="text-xs text-muted-foreground">
                  Not listed? Copy the code in your app, then paste it.
                </span>
              </div>
            ) : null}
          </div>
        )
      ) : device === "iphone" || device === "mac" ? (
        <>
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              className={cn(!pasteButton && "col-span-2")}
              onClick={() => document.getElementById(inputId)?.focus()}
            >
              Show my code
            </Button>
            {pasteButton}
          </div>
          <p className="text-xs text-muted-foreground">
            {device === "iphone"
              ? "Your iPhone offers the Chronicon code above the keyboard: tap it. Using another authenticator app? Copy the code there, then tap Paste code."
              : "Safari offers the Chronicon code from Passwords: click it. Using another app? Copy the code there, then click Paste code."}
          </p>
        </>
      ) : pasteButton ? (
        <div className="flex items-center gap-2">
          {pasteButton}
          <span className="text-xs text-muted-foreground">
            Copy the code in your authenticator, then paste it here.
          </span>
        </div>
      ) : null}
      {pasteError ? (
        <p className="text-xs text-destructive">{pasteError}</p>
      ) : null}
    </div>
  )
}
