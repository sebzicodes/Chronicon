"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, type FormEvent } from "react"
import {
  signInWithEmailAndPassword,
  type MultiFactorResolver,
} from "firebase/auth"

import { Button } from "@/components/ui/button"
import { DevSignInButton } from "@/components/dev-sign-in-button"
import { TotpCodeInput } from "@/components/totp-code-input"
import { auth } from "@/lib/firebase"
import {
  resolveTotpSignIn,
  twoFactorErrorMessage,
  twoFactorResolver,
} from "@/lib/two-factor"

const inputClass =
  "h-9 w-full rounded-md border border-border bg-background px-3 text-base outline-none md:text-sm focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  // Set once the password is right and the account needs its 2FA code.
  const [resolver, setResolver] = useState<MultiFactorResolver | null>(null)
  const [code, setCode] = useState("")

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      await signInWithEmailAndPassword(auth, email, password)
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

  async function onCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!resolver) return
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
          <p className="mt-6 text-xs text-muted-foreground">
            Lost access to your authenticator app? Contact support to reset
            two-factor authentication on your account.
          </p>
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
