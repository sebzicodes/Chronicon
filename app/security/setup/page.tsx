"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useRef, useState, type FormEvent } from "react"
import {
  sendEmailVerification,
  signOut,
  type TotpSecret,
  type User,
} from "firebase/auth"
import QRCode from "qrcode"

import { BackupCodesPanel } from "@/components/backup-codes-panel"
import { TotpCodeInput } from "@/components/totp-code-input"
import { Button } from "@/components/ui/button"
import { useRequireAuth } from "@/hooks/use-require-auth"
import { createBackupCodes } from "@/lib/backup-codes"
import { auth } from "@/lib/firebase"
import {
  finishTotpEnrollment,
  hasTwoFactor,
  startTotpEnrollment,
  twoFactorErrorMessage,
} from "@/lib/two-factor"

/**
 * Required two-factor setup, right after the email and password at sign up,
 * before the account (profile) is made, and where accounts without 2FA are
 * sent: 1. verify your email (Firebase requires it before a
 * second factor), 2. scan the QR code with an authenticator app and enter
 * its code. Then on to `?next=` (default: the dashboard).
 */
export default function TwoFactorSetupPage() {
  return (
    <Suspense>
      <Setup />
    </Suspense>
  )
}

/** Only same-site paths, so `?next=` can't send people elsewhere. */
function safeNext(value: string | null) {
  return value && value.startsWith("/") && !value.startsWith("//")
    ? value
    : "/dashboard"
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh justify-center px-4 py-10 sm:items-center sm:px-6">
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 text-card-foreground sm:p-8">
        {children}
      </div>
    </div>
  )
}

function Setup() {
  const { user, loading } = useRequireAuth({ allowWithoutTwoFactor: true })
  const router = useRouter()
  const next = safeNext(useSearchParams().get("next"))
  // Re-render after reloading the user (email verified, factor enrolled).
  const [, setVersion] = useState(0)
  const refresh = () => setVersion((v) => v + 1)

  // After the authenticator: step 3, the backup codes, shown once.
  const [stage, setStage] = useState<"setup" | "codes">("setup")
  const [codes, setCodes] = useState<string[] | null>(null)
  const [codesError, setCodesError] = useState<string | null>(null)

  const done = Boolean(user && hasTwoFactor(user))
  useEffect(() => {
    if (done && stage === "setup") router.replace(next)
  }, [done, stage, next, router])

  function makeCodes(u: User) {
    setStage("codes")
    setCodesError(null)
    createBackupCodes(u.uid)
      .then(setCodes)
      .catch((err) =>
        setCodesError(
          err instanceof Error ? err.message : "Couldn't make backup codes."
        )
      )
  }

  if (loading || !user || (done && stage === "setup"))
    return (
      <div className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">
        Loading…
      </div>
    )

  if (stage === "codes")
    return (
      <Shell>
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Step 3 of 3
        </p>
        <h1 className="mt-1 font-heading text-xl font-semibold">
          Save your backup codes
        </h1>
        <div className="mt-4 flex flex-col gap-4">
          {codes ? (
            <BackupCodesPanel codes={codes} email={user.email} />
          ) : codesError ? (
            <div className="flex flex-col gap-2">
              <p className="text-sm text-destructive">{codesError}</p>
              <Button
                variant="outline"
                className="self-start"
                onClick={() => makeCodes(user)}
              >
                Try again
              </Button>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Making your codes…</p>
          )}
          <Button
            disabled={!codes && !codesError}
            onClick={() => router.replace(next)}
          >
            {codes ? "I've saved them, continue" : "Skip for now"}
          </Button>
        </div>
      </Shell>
    )

  return (
    <Shell>
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        Step {user.emailVerified ? 2 : 1} of 3
      </p>
      <h1 className="mt-1 font-heading text-xl font-semibold">
        Secure your account
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Before your account is made, confirm it&apos;s really you. Chronicon
        uses two-factor authentication: each sign in needs your password and a
        code from an authenticator app (Apple Passwords works too).
      </p>
      <div className="mt-6">
        {user.emailVerified ? (
          <EnrollAuthenticator user={user} onDone={() => makeCodes(user)} />
        ) : (
          <VerifyEmail user={user} onVerified={refresh} />
        )}
      </div>
      <Button
        variant="ghost"
        size="sm"
        className="mt-6"
        onClick={() => signOut(auth).then(() => router.replace("/login"))}
      >
        Sign out
      </Button>
    </Shell>
  )
}

/** Step 1: send the verification email, then wait for the click. */
function VerifyEmail({
  user,
  onVerified,
}: {
  user: User
  onVerified: () => void
}) {
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const autoSent = useRef(false)

  async function send() {
    setSending(true)
    setError(null)
    try {
      await sendEmailVerification(user)
      setSent(true)
    } catch (err) {
      setError(twoFactorErrorMessage(err))
    } finally {
      setSending(false)
    }
  }

  // Send one automatically on arrival.
  useEffect(() => {
    if (autoSent.current) return
    autoSent.current = true
    void send()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Notice the click (in another tab or the mail app) without a refresh.
  useEffect(() => {
    const timer = setInterval(async () => {
      await user.reload().catch(() => {})
      if (user.emailVerified) {
        clearInterval(timer)
        // A fresh token carries email_verified, which enrollment needs.
        await user.getIdToken(true).catch(() => {})
        onVerified()
      }
    }, 3000)
    return () => clearInterval(timer)
  }, [user, onVerified])

  return (
    <div className="flex flex-col gap-4">
      <h2 className="font-semibold">Verify your email</h2>
      <p className="text-sm text-muted-foreground">
        {sent ? "We sent a link to " : "We'll send a link to "}
        <span className="font-medium break-all text-foreground">
          {user.email}
        </span>
        . Open it, then come back here. This page moves on by itself.
      </p>
      <p className="text-xs text-muted-foreground">
        Can&apos;t find it? Check your spam folder.
      </p>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button
        variant="outline"
        className="self-start"
        disabled={sending}
        onClick={send}
      >
        {sending ? "Sending…" : sent ? "Send it again" : "Send the link"}
      </Button>
    </div>
  )
}

/** Step 2: QR code (or key) for the app, then its first code. */
function EnrollAuthenticator({
  user,
  onDone,
}: {
  user: User
  onDone: () => void
}) {
  const [secret, setSecret] = useState<TotpSecret | null>(null)
  const [qr, setQr] = useState<string | null>(null)
  const [otpUrl, setOtpUrl] = useState<string | null>(null)
  const [code, setCode] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true
    startTotpEnrollment(user)
      .then(async (s) => {
        const url = s.generateQrCodeUrl(user.email ?? "Chronicon", "Chronicon")
        setSecret(s)
        setOtpUrl(url)
        setQr(await QRCode.toDataURL(url, { margin: 1, width: 220 }))
      })
      .catch((err) => setError(twoFactorErrorMessage(err)))
  }, [user])

  async function confirm(event: FormEvent) {
    event.preventDefault()
    if (!secret) return
    setBusy(true)
    setError(null)
    try {
      await finishTotpEnrollment(user, secret, code)
      await user.reload()
      onDone()
    } catch (err) {
      setError(twoFactorErrorMessage(err))
      setBusy(false)
    }
  }

  return (
    <form onSubmit={confirm} className="flex flex-col gap-4">
      <h2 className="font-semibold">Set up your authenticator app</h2>
      <ol className="flex list-decimal flex-col gap-1 pl-5 text-sm text-muted-foreground">
        <li>
          On iPhone, Apple Passwords can hold the code: scan the QR code with
          the Camera or tap the link below. Or use any authenticator app (Google
          Authenticator, Microsoft Authenticator, 1Password, Authy…).
        </li>
        <li>Scan this QR code with it, or enter the key by hand.</li>
        <li>Type the 6-digit code it shows.</li>
      </ol>

      {!secret && !error ? (
        <p className="text-sm text-muted-foreground">Preparing…</p>
      ) : null}
      {qr ? (
        // eslint-disable-next-line @next/next/no-img-element -- a data URL, not a remote image
        <img
          src={qr}
          alt="QR code to add Chronicon to your authenticator app"
          width={220}
          height={220}
          className="self-center rounded-lg bg-white p-2"
        />
      ) : null}
      {secret ? (
        <div className="flex flex-col gap-1 text-sm">
          <p className="text-muted-foreground">Key (if you can&apos;t scan):</p>
          <code className="rounded-md bg-muted px-3 py-2 font-mono text-sm break-all select-all">
            {secret.secretKey}
          </code>
          {otpUrl ? (
            <a href={otpUrl} className="self-start text-primary underline">
              On this phone? Open in your authenticator app
            </a>
          ) : null}
        </div>
      ) : null}

      {secret ? (
        <div className="flex flex-col gap-1.5">
          <label htmlFor="totp-code" className="text-sm font-medium">
            Code from the app
          </label>
          <TotpCodeInput value={code} onChange={setCode} autoFocus={false} />
        </div>
      ) : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {secret ? (
        <Button type="submit" disabled={busy || code.length !== 6}>
          {busy ? "Turning it on…" : "Turn on two-factor"}
        </Button>
      ) : null}
    </form>
  )
}
