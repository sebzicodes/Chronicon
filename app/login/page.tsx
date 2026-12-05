"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useRef, useState, type FormEvent } from "react"
import {
  signInWithEmailAndPassword,
  type MultiFactorResolver,
} from "firebase/auth"

import { Button } from "@/components/ui/button"
import { AuthenticatorHelp } from "@/components/authenticator-help"
import { AuthenticatorShortcut } from "@/components/authenticator-shortcut"
import { DevSignInButton } from "@/components/dev-sign-in-button"
import { TotpCodeInput } from "@/components/totp-code-input"
import { startAppCheck } from "@/lib/app-check"
import { auth } from "@/lib/firebase"
import { redeemBackupCode } from "@/lib/backup-codes"
import {
  resolveTotpSignIn,
  twoFactorErrorMessage,
  twoFactorResolver,
} from "@/lib/two-factor"

const inputClass =
  "h-9 w-full rounded-md border border-border bg-background px-3 text-base outline-none md:text-sm focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

// useSearchParams needs a Suspense boundary.
export default function LoginPage() {
  // Firebase App Check (off until configured; lib/app-check.ts).
  useEffect(startAppCheck, [])
  return (
    <Suspense>
      <Login />
    </Suspense>
  )
}

function Login() {
  const router = useRouter()
  // "Sign in instead" from sign up passes the email along.
  const [email, setEmail] = useState(useSearchParams().get("email") ?? "")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  // Set once the password is right and the account needs its 2FA code.
  const [resolver, setResolver] = useState<MultiFactorResolver | null>(null)
  const [code, setCode] = useState("")
  const lastTried = useRef("")
  // Six digits typed, pasted or autofilled: sign in straight away.
  useEffect(() => {
    if (resolver && code.length === 6 && code !== lastTried.current)
      void onCode()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, resolver])
  // Lost phone: sign in with a backup code instead.
  const [usingBackup, setUsingBackup] = useState(false)
  // Lost phone and backup codes: ask an admin to reset two-factor.
  const [askingHelp, setAskingHelp] = useState(false)
  const [helpMessage, setHelpMessage] = useState("")
  const [helpSent, setHelpSent] = useState<"sent" | "already" | null>(null)
  const [backupCode, setBackupCode] = useState("")

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      await signInWithEmailAndPassword(auth, email.trim(), password)
      // No second factor yet: the app sends them to set one up.
      router.push("/dashboard")
    } catch (err) {
      const next = twoFactorResolver(auth, err)
      if (next) {
        setResolver(next)
      } else {
        setError(err instanceof Error ? err.message : "Something went wrong.")
      }
      setSubmitting(false)
    }
  }

  async function onCode(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault()
    if (!resolver || submitting || code.length !== 6) return
    lastTried.current = code
    setError(null)
    setSubmitting(true)
    try {
      await resolveTotpSignIn(resolver, code)
      router.push("/dashboard")
    } catch (err) {
      setError(twoFactorErrorMessage(err))
      setSubmitting(false)
    }
  }

  async function onBackupCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      // The server checks the password and code, then removes the lost
      // authenticator; this sign in then goes through without a code and
      // the app sends them to set up their new phone.
      await redeemBackupCode(email, password, backupCode)
      await signInWithEmailAndPassword(auth, email, password)
      router.push("/security/setup?next=/dashboard")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't use that code.")
      setSubmitting(false)
    }
  }

  async function onHelp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const response = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, message: helpMessage }),
      })
      const body = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(body.error ?? "Couldn't send it.")
      setHelpSent(body.alreadyOpen ? "already" : "sent")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't send it.")
    } finally {
      setSubmitting(false)
    }
  }

  const cantGetIn = (
    <button
      type="button"
      onClick={() => {
        setAskingHelp(true)
        setError(null)
      }}
      className="text-sm text-muted-foreground underline-offset-4 hover:underline"
    >
      Can&apos;t get in?
    </button>
  )

  if (resolver && askingHelp) {
    return (
      <div className="flex min-h-svh items-center justify-center px-6">
        <div className="w-full max-w-sm rounded-xl border border-border bg-card p-8 text-card-foreground">
          <h1 className="font-heading text-xl font-semibold">
            Can&apos;t get in?
          </h1>
          {helpSent ? (
            <div className="mt-4 flex flex-col gap-4 text-sm">
              <p>
                {helpSent === "already"
                  ? "You've already asked, and it's being looked at."
                  : "Request sent."}{" "}
                We&apos;ll check it&apos;s really you and email{" "}
                <span className="font-medium break-all">{email}</span> once
                two-factor is reset.
              </p>
              <p className="text-muted-foreground">
                Then just sign in with your email and password, and set up your
                new phone. Save the new backup codes somewhere other than your
                phone.
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  setAskingHelp(false)
                  setHelpSent(null)
                }}
              >
                Back to sign in
              </Button>
            </div>
          ) : (
            <form onSubmit={onHelp} className="mt-4 flex flex-col gap-4">
              <p className="text-sm text-muted-foreground">
                Lost your phone and your backup codes? Ask us to reset
                two-factor on <span className="break-all">{email}</span>.
                We&apos;ll make sure it&apos;s really you first, usually by
                email.
              </p>
              <textarea
                aria-label="What happened?"
                maxLength={1000}
                value={helpMessage}
                onChange={(event) => setHelpMessage(event.target.value)}
                placeholder="What happened? (e.g. my phone broke and I didn't save the codes)"
                className="min-h-24 w-full rounded-md border border-border bg-background px-3 py-2 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm"
              />
              {error ? (
                <p className="text-sm text-destructive">{error}</p>
              ) : null}
              <Button type="submit" disabled={submitting}>
                {submitting ? "Sending…" : "Ask for a reset"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setAskingHelp(false)
                  setError(null)
                }}
              >
                Back
              </Button>
            </form>
          )}
        </div>
      </div>
    )
  }

  if (resolver && usingBackup) {
    return (
      <div className="flex min-h-svh items-center justify-center px-6">
        <div className="w-full max-w-sm rounded-xl border border-border bg-card p-8 text-card-foreground">
          <h1 className="font-heading text-xl font-semibold">
            Use a backup code
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Enter one of the backup codes you saved when you set up two-factor
            (like ABCDE-FGHJK). It removes your old authenticator so you can set
            up your new phone right after.
          </p>
          <form onSubmit={onBackupCode} className="mt-6 flex flex-col gap-4">
            <input
              aria-label="Backup code"
              autoFocus
              autoCapitalize="characters"
              autoCorrect="off"
              autoComplete="one-time-code"
              spellCheck={false}
              maxLength={20}
              value={backupCode}
              onChange={(event) => setBackupCode(event.target.value)}
              placeholder="ABCDE-FGHJK"
              className={`${inputClass} text-center font-mono tracking-widest uppercase`}
            />
            {error ? <p className="text-sm text-destructive">{error}</p> : null}
            <Button
              type="submit"
              disabled={
                submitting ||
                backupCode.replace(/[^a-z0-9]/gi, "").length !== 10
              }
            >
              {submitting ? "Checking…" : "Use backup code"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setUsingBackup(false)
                setError(null)
              }}
            >
              Use my authenticator app instead
            </Button>
            {cantGetIn}
          </form>
        </div>
      </div>
    )
  }

  if (resolver) {
    return (
      <div className="flex min-h-svh items-center justify-center px-6">
        <div className="w-full max-w-sm rounded-xl border border-border bg-card p-8 text-card-foreground">
          <h1 className="font-heading text-xl font-semibold">
            Enter your code
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Open your authenticator app and enter the 6-digit code for
            Chronicon.
          </p>
          <form onSubmit={onCode} className="mt-6 flex flex-col gap-4">
            <TotpCodeInput value={code} onChange={setCode} />
            <AuthenticatorShortcut inputId="totp-code" onCode={setCode} />
            <AuthenticatorHelp mode="signin" collapsed />
            {error ? <p className="text-sm text-destructive">{error}</p> : null}
            <Button
              type="submit"
              disabled={submitting || code.length !== 6}
              className="mt-2"
            >
              {submitting ? "Checking…" : "Verify"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setResolver(null)
                setCode("")
                setError(null)
              }}
            >
              Back
            </Button>
          </form>
          <button
            type="button"
            onClick={() => {
              setUsingBackup(true)
              setError(null)
            }}
            className="mt-6 text-sm text-primary underline-offset-4 hover:underline"
          >
            Lost your phone? Use a backup code
          </button>
          <div className="mt-2">{cantGetIn}</div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-svh items-center justify-center px-6">
      <div className="w-full max-w-sm rounded-xl border border-border bg-card p-8 text-card-foreground">
        <h1 className="font-heading text-xl font-semibold">Sign in</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Welcome back to Chronicon.
        </p>

        <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-sm font-medium">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={inputClass}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className="text-sm font-medium">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={inputClass}
            />
          </div>

          {error ? <p className="text-sm text-destructive">{error}</p> : null}

          <Button type="submit" disabled={submitting} className="mt-2">
            {submitting ? "Signing in…" : "Sign in"}
          </Button>
        </form>

        <DevSignInButton />

        <p className="mt-6 text-center text-sm text-muted-foreground">
          New here?{" "}
          <Link
            href="/start"
            className="text-primary underline-offset-4 hover:underline"
          >
            Start your adventure
          </Link>
        </p>
      </div>
    </div>
  )
}
