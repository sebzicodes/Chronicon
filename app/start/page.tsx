"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  useEffect,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react"
import { FirebaseError } from "firebase/app"
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth"

import { Button } from "@/components/ui/button"
import { AuthenticatorHelp } from "@/components/authenticator-help"
import { DevSignInButton } from "@/components/dev-sign-in-button"
import { Underage } from "@/components/underage"
import { wasUnderage } from "@/lib/age"
import { startAppCheck } from "@/lib/app-check"
import { auth } from "@/lib/firebase"
import { NAME_MAX } from "@/lib/profile"

const inputClass =
  "h-9 w-full rounded-md border border-border bg-background px-3 text-base outline-none md:text-sm focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

function noop() {
  return () => {}
}

export default function SignUpPage() {
  // Firebase App Check (off until configured; lib/app-check.ts).
  useEffect(startAppCheck, [])
  const router = useRouter()
  // Terms, privacy and guidelines, accepted to sign up (lib/legal.ts).
  const [agreed, setAgreed] = useState(false)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  // Set when that email already has an account (one account per email).
  const [taken, setTaken] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setTaken(false)
    setSubmitting(true)

    try {
      const { user } = await createUserWithEmailAndPassword(
        auth,
        email.trim().toLowerCase(),
        password
      )
      // Only the sign-in itself exists so far. The Chronicon account (the
      // users/{uid} profile, everything else) is made on /welcome, after the
      // email is verified and the authenticator app is set up.
      await updateProfile(user, { displayName: name.trim() })
      router.push("/security/setup?next=/welcome")
    } catch (err) {
      const code = err instanceof FirebaseError ? err.code : ""
      if (code === "auth/email-already-in-use") setTaken(true)
      else
        setError(
          code === "auth/invalid-email"
            ? "That email address doesn't look right."
            : code === "auth/weak-password"
              ? "Use a password of at least 6 characters."
              : err instanceof Error
                ? err.message
                : "Something went wrong."
        )
      setSubmitting(false)
    }
  }

  // Someone under 13 was turned away on this device (lib/age.ts).
  const underage = useSyncExternalStore(noop, wasUnderage, () => false)
  if (underage) return <Underage />

  return (
    <div className="flex min-h-svh items-center justify-center px-6">
      <div className="w-full max-w-sm rounded-xl border border-border bg-card p-8 text-card-foreground">
        <h1 className="font-heading text-xl font-semibold">
          Start your adventure
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Create an account to begin.
        </p>

        <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="name" className="text-sm font-medium">
              Name{" "}
              <span className="font-normal text-muted-foreground">
                (private: others see your @username)
              </span>
            </label>
            <input
              id="name"
              autoComplete="name"
              required
              maxLength={NAME_MAX}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={inputClass}
            />
          </div>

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
              autoComplete="new-password"
              required
              minLength={6}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={inputClass}
            />
          </div>

          {taken ? (
            <div className="rounded-lg border border-border bg-muted/50 p-3 text-sm">
              <p>
                There&apos;s already a Chronicon account for this email. Each
                email can only have one.
              </p>
              <Link
                href={`/login?email=${encodeURIComponent(email.trim())}`}
                className="mt-1 inline-block font-medium text-primary underline-offset-4 hover:underline"
              >
                Sign in instead
              </Link>
              <p className="mt-1 text-xs text-muted-foreground">
                Started signing up before? Signing in picks up where you left
                off.
              </p>
            </div>
          ) : null}
          <label className="flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              required
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 size-4 shrink-0"
            />
            <span>
              I&apos;m 13 or older and I agree to the{" "}
              <Link href="/terms" className="underline" target="_blank">
                terms
              </Link>
              ,{" "}
              <Link href="/privacy" className="underline" target="_blank">
                privacy policy
              </Link>{" "}
              and{" "}
              <Link
                href="/community-guidelines"
                className="underline"
                target="_blank"
              >
                community guidelines
              </Link>
              .
            </span>
          </label>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}

          <Button
            type="submit"
            disabled={submitting || !agreed}
            className="mt-2"
          >
            {submitting ? "Creating account…" : "Create account"}
          </Button>
        </form>

        <div className="mt-6 flex flex-col gap-2">
          <p className="text-xs text-muted-foreground">
            Chronicon protects every account with two-factor sign in. After this
            you&apos;ll verify your email and add Chronicon to an authenticator:
            built into iPhone and Mac (Passwords), or a free app on Android.
          </p>
          <AuthenticatorHelp
            mode="setup"
            collapsed
            title="How does the authenticator work?"
          />
        </div>

        <DevSignInButton />

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already adventuring?{" "}
          <Link
            href="/login"
            className="text-primary underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
