"use client"

import { useState, type FormEvent } from "react"
import {
  deleteUser,
  EmailAuthProvider,
  reauthenticateWithCredential,
  type User,
} from "firebase/auth"

import { inputClass } from "@/components/form-fields"
import { TotpCodeInput } from "@/components/totp-code-input"
import { Button } from "@/components/ui/button"
import { deleteAccountData } from "@/lib/delete-account"
import { auth } from "@/lib/firebase"
import {
  hasTwoFactor,
  resolveTotpSignIn,
  twoFactorErrorMessage,
  twoFactorResolver,
} from "@/lib/two-factor"

/**
 * Profile → Delete account. The first click only opens "Are you sure?";
 * deleting then needs the password (and the authenticator code), which
 * Firebase requires anyway before deleting a sign-in. Everything the user
 * has is deleted first (lib/delete-account.ts), then the sign-in itself.
 */
export function DeleteAccount({ user }: { user: User }) {
  const [sure, setSure] = useState(false)
  const [password, setPassword] = useState("")
  const [code, setCode] = useState("")
  const [status, setStatus] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const needsCode = hasTwoFactor(user)

  async function onDelete(event: FormEvent) {
    event.preventDefault()
    if (!user.email) return
    setError(null)
    setStatus("Checking it's you…")
    try {
      // 1. Prove it's them (Firebase only deletes after a fresh sign in).
      try {
        await reauthenticateWithCredential(
          user,
          EmailAuthProvider.credential(user.email, password)
        )
      } catch (err) {
        const resolver = twoFactorResolver(auth, err)
        if (!resolver) throw err
        await resolveTotpSignIn(resolver, code)
      }
      // 2. Everything they have, then 3. the sign-in itself.
      setStatus("Deleting your things…")
      await deleteAccountData(user.uid)
      setStatus("Deleting your account…")
      await deleteUser(user)
      window.location.assign("/")
    } catch (err) {
      setStatus(null)
      setError(
        err instanceof Error &&
          "code" in err &&
          (err.code === "auth/invalid-credential" ||
            err.code === "auth/wrong-password")
          ? "That password isn't right."
          : twoFactorErrorMessage(err)
      )
    }
  }

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-destructive/40 p-6">
      <div>
        <h2 className="text-sm font-semibold">Delete account</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Permanently delete your Chronicon account and everything in it.
        </p>
      </div>

      {!sure ? (
        <Button
          variant="outline"
          className="self-start text-destructive"
          onClick={() => setSure(true)}
        >
          Delete account
        </Button>
      ) : (
        <form onSubmit={onDelete} className="flex flex-col gap-4">
          <div className="rounded-lg bg-destructive/10 p-4 text-sm">
            <p className="font-semibold">Are you sure?</p>
            <p className="mt-1">
              This permanently deletes your profile, username and photo, your
              characters, NPCs, creatures, items, lore and maps, every dungeon
              you run (for everyone in it), your messages and friendships, and
              collectives you own. You&apos;ll leave dungeons and collectives
              you&apos;re part of. <b>It can&apos;t be undone.</b>
            </p>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="delete-password" className="text-sm font-medium">
              Your password
            </label>
            <input
              id="delete-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={inputClass}
            />
          </div>
          {needsCode ? (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="totp-code" className="text-sm font-medium">
                Code from your authenticator
              </label>
              <TotpCodeInput
                value={code}
                onChange={setCode}
                autoFocus={false}
              />
            </div>
          ) : null}
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <div className="flex flex-wrap gap-2">
            <Button
              type="submit"
              variant="destructive"
              disabled={
                !!status || !password || (needsCode && code.length !== 6)
              }
            >
              {status ?? "Yes, delete my account"}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={!!status}
              onClick={() => {
                setSure(false)
                setPassword("")
                setCode("")
                setError(null)
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}
    </section>
  )
}
