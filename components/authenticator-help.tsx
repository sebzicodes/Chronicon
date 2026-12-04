"use client"

import { useState, useSyncExternalStore } from "react"

import { cn } from "@/lib/utils"

export type Device = "iphone" | "android" | "mac" | "other"

const DEVICES: { id: Device; label: string }[] = [
  { id: "iphone", label: "iPhone" },
  { id: "android", label: "Android" },
  { id: "mac", label: "Mac" },
  { id: "other", label: "Windows / other" },
]

const GOOGLE_AUTHENTICATOR =
  "https://play.google.com/store/apps/details?id=com.google.android.apps.authenticator2"

/** The device in hand, from the browser (call only in the browser). */
export function detectDevice(): Device {
  const ua = navigator.userAgent
  if (
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  )
    return "iphone"
  if (/Android/i.test(ua)) return "android"
  if (/Macintosh|Mac OS X/.test(ua)) return "mac"
  return "other"
}

function noop() {
  return () => {}
}

function Steps({ children }: { children: React.ReactNode }) {
  return (
    <ol className="flex list-decimal flex-col gap-1.5 pl-5 text-sm">
      {children}
    </ol>
  )
}

function B({ children }: { children: React.ReactNode }) {
  return <span className="font-medium text-foreground">{children}</span>
}

/** Setting it up: scanning the QR code (or adding the key). */
function SetupSteps({ device }: { device: Device }) {
  switch (device) {
    case "iphone":
      return (
        <Steps>
          <li>
            No app to install: your iPhone&apos;s <B>Passwords</B> app holds the
            codes (on older iOS it&apos;s Settings → Passwords).
          </li>
          <li>
            <B>On this iPhone:</B> tap{" "}
            <B>&ldquo;Open in your authenticator app&rdquo;</B> under the QR
            code, then choose your Chronicon login to save it to.
          </li>
          <li>
            <B>On a computer:</B> open the iPhone <B>Camera</B>, point it at the
            QR code, and tap <B>Add verification code</B>.
          </li>
          <li>
            Passwords now shows a 6-digit code for Chronicon. Type it in to
            finish.
          </li>
        </Steps>
      )
    case "android":
      return (
        <Steps>
          <li>
            Install{" "}
            <a
              href={GOOGLE_AUTHENTICATOR}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              Google Authenticator
            </a>{" "}
            (free) from the Play Store, or use Microsoft Authenticator.
          </li>
          <li>
            <B>On this phone:</B> tap{" "}
            <B>&ldquo;Open in your authenticator app&rdquo;</B> under the QR
            code. If nothing opens, copy the key instead, then in the app tap{" "}
            <B>+</B> → <B>Enter a setup key</B>.
          </li>
          <li>
            <B>On a computer:</B> in the app tap <B>+</B> →{" "}
            <B>Scan a QR code</B> and point your phone at the screen.
          </li>
          <li>
            The app shows a 6-digit code for Chronicon. Type it in to finish.
          </li>
        </Steps>
      )
    case "mac":
      return (
        <Steps>
          <li>
            <B>Easiest:</B> open your iPhone <B>Camera</B>, point it at the QR
            code and tap <B>Add verification code</B> (or scan it with any
            authenticator app on your phone).
          </li>
          <li>
            <B>Mac only:</B> click{" "}
            <B>&ldquo;Open in your authenticator app&rdquo;</B> under the QR
            code. It opens the Mac <B>Passwords</B> app; choose your Chronicon
            login to save it to.
          </li>
          <li>Type the 6-digit code it shows to finish.</li>
        </Steps>
      )
    case "other":
      return (
        <Steps>
          <li>
            <B>Use your phone:</B> iPhone, scan the QR code with the{" "}
            <B>Camera</B> and tap <B>Add verification code</B>; Android, install{" "}
            <a
              href={GOOGLE_AUTHENTICATOR}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              Google Authenticator
            </a>{" "}
            and tap <B>+</B> → <B>Scan a QR code</B>.
          </li>
          <li>
            <B>No phone?</B> Password managers like Bitwarden or 1Password can
            hold the code: add a new login item, and paste the key shown under
            the QR code into its one-time password (TOTP) field.
          </li>
          <li>Type the 6-digit code it shows to finish.</li>
        </Steps>
      )
  }
}

/** Signing in: where the current code is. */
function SignInSteps({ device }: { device: Device }) {
  switch (device) {
    case "iphone":
      return (
        <Steps>
          <li>
            Tap the code box: your keyboard usually offers the code right away
            (from <B>Passwords</B>). Tap it.
          </li>
          <li>
            Or open the <B>Passwords</B> app, search <B>Chronicon</B>, and copy
            the 6-digit <B>Verification code</B>.
          </li>
        </Steps>
      )
    case "android":
      return (
        <Steps>
          <li>
            Open <B>Google Authenticator</B> (or the app you used) and find{" "}
            <B>Chronicon</B>.
          </li>
          <li>Type the 6-digit code, or tap it to copy and paste.</li>
        </Steps>
      )
    case "mac":
      return (
        <Steps>
          <li>
            In Safari the code box often fills itself: click it and choose the
            suggestion.
          </li>
          <li>
            Or open <B>Passwords</B> (on your Mac or iPhone), search{" "}
            <B>Chronicon</B>, and copy the <B>Verification code</B>.
          </li>
        </Steps>
      )
    case "other":
      return (
        <Steps>
          <li>
            Open the authenticator you set up (your phone&apos;s Passwords or
            authenticator app, or your password manager) and find{" "}
            <B>Chronicon</B>.
          </li>
          <li>Type the 6-digit code it shows.</li>
        </Steps>
      )
  }
}

/**
 * How to set up or find a two-factor code, for the device in hand (picked
 * automatically, with tabs for the others). `collapsed` starts it as a
 * "how?" link that opens the instructions.
 */
export function AuthenticatorHelp({
  mode,
  collapsed = false,
  title,
}: {
  mode: "setup" | "signin"
  collapsed?: boolean
  title?: string
}) {
  // The device is only known in the browser: null on the server.
  const detected = useSyncExternalStore<Device | null>(
    noop,
    detectDevice,
    () => null
  )
  const [picked, setPicked] = useState<Device | null>(null)
  const [open, setOpen] = useState(!collapsed)
  const device = picked ?? detected ?? "iphone"
  const heading =
    title ??
    (mode === "setup" ? "How to set it up" : "Where do I find my code?")

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-muted/40 p-3 text-muted-foreground">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between gap-2 text-left text-sm font-medium text-foreground"
      >
        {heading}
        <span aria-hidden="true" className="text-muted-foreground">
          {open ? "−" : "+"}
        </span>
      </button>
      {open ? (
        <>
          <div
            role="tablist"
            aria-label="Your device"
            className="flex flex-wrap gap-1"
          >
            {DEVICES.map((d) => (
              <button
                key={d.id}
                type="button"
                role="tab"
                aria-selected={device === d.id}
                onClick={() => setPicked(d.id)}
                className={cn(
                  "rounded-full border px-2.5 py-0.5 text-xs",
                  device === d.id
                    ? "border-primary bg-primary/10 text-foreground"
                    : "border-border hover:bg-muted"
                )}
              >
                {d.label}
              </button>
            ))}
          </div>
          {mode === "setup" ? (
            <SetupSteps device={device} />
          ) : (
            <SignInSteps device={device} />
          )}
        </>
      ) : null}
    </div>
  )
}
