"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, type FormEvent } from "react"
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth"

import { Button } from "@/components/ui/button"
import { AuthenticatorHelp } from "@/components/authenticator-help"
import { DevSignInButton } from "@/components/dev-sign-in-button"
import { auth } from "@/lib/firebase"
import { NAME_MAX } from "@/lib/profile"

const inputClass =
  "h-9 w-full rounded-md border border-border bg-background px-3 text-base outline-none md:text-sm focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

export default function SignUpPage() {
  const router = useRouter()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const { user } = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      )
      // Only the sign-in itself exists so far. The Chronicon account (the
      // users/{uid} profile, everything else) is made on /welcome, after the
      // email is verified and the authenticator app is set up.
      await updateProfile(user, { displayName: name.trim() })
      router.push("/security/setup?next=/welcome")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
      setSubmitting(false)
    }
  }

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

          {error ? <p className="text-sm text-destructive">{error}</p> : null}

          <Button type="submit" disabled={submitting} className="mt-2">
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
