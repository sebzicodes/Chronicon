// Two-factor authentication with an authenticator app (TOTP), through
// Firebase Auth's multi-factor support. Required for every account: sign up
// ends with setting it up (/security/setup), sign in asks for a code, and
// signed-in pages send accounts without it to setup (hooks/use-require-auth.ts).
// Needs the project on "Firebase Authentication with Identity Platform" with
// TOTP enabled; see documentation/two-factor.md.

import { FirebaseError } from "firebase/app"
import {
  getMultiFactorResolver,
  multiFactor,
  TotpMultiFactorGenerator,
  type Auth,
  type MultiFactorError,
  type MultiFactorResolver,
  type TotpSecret,
  type User,
} from "firebase/auth"

export const TOTP_FACTOR_ID = TotpMultiFactorGenerator.FACTOR_ID

/** True when the account has an authenticator app enrolled. */
export function hasTwoFactor(user: User) {
  return multiFactor(user).enrolledFactors.some(
    (f) => f.factorId === TOTP_FACTOR_ID
  )
}

/**
 * The dev-only test account (see components/dev-sign-in-button.tsx) skips
 * 2FA in `next dev`, so Dev sign in can keep resetting it in one click.
 */
export function isTwoFactorExempt(user: User) {
  return (
    process.env.NODE_ENV === "development" &&
    Boolean(process.env.NEXT_PUBLIC_DEV_EMAIL) &&
    user.email === process.env.NEXT_PUBLIC_DEV_EMAIL
  )
}

export function needsTwoFactorSetup(user: User) {
  return !isTwoFactorExempt(user) && !hasTwoFactor(user)
}

/** Starts enrollment: a new secret to show as a QR code. */
export async function startTotpEnrollment(user: User) {
  const session = await multiFactor(user).getSession()
  return TotpMultiFactorGenerator.generateSecret(session)
}

/** Finishes enrollment with the first code from the app. */
export function finishTotpEnrollment(
  user: User,
  secret: TotpSecret,
  code: string
) {
  return multiFactor(user).enroll(
    TotpMultiFactorGenerator.assertionForEnrollment(secret, code.trim()),
    "Authenticator app"
  )
}

/** Removes every authenticator (before setting up a new one). */
export async function removeTotp(user: User) {
  for (const factor of multiFactor(user).enrolledFactors) {
    if (factor.factorId === TOTP_FACTOR_ID)
      await multiFactor(user).unenroll(factor)
  }
}

/**
 * Sign in needs a second step: returns the resolver to finish it with a
 * code, or null for any other error.
 */
export function twoFactorResolver(auth: Auth, err: unknown) {
  if (
    err instanceof FirebaseError &&
    err.code === "auth/multi-factor-auth-required"
  ) {
    return getMultiFactorResolver(auth, err as MultiFactorError)
  }
  return null
}

/** Finishes a sign in with the authenticator's code. */
export function resolveTotpSignIn(resolver: MultiFactorResolver, code: string) {
  const hint = resolver.hints.find((h) => h.factorId === TOTP_FACTOR_ID)
  if (!hint) throw new Error("This account has no authenticator app set up.")
  return resolver.resolveSignIn(
    TotpMultiFactorGenerator.assertionForSignIn(hint.uid, code.trim())
  )
}

/** Friendly text for the Firebase errors this flow can hit. */
export function twoFactorErrorMessage(err: unknown) {
  if (err instanceof FirebaseError) {
    switch (err.code) {
      case "auth/invalid-verification-code":
      case "auth/missing-code":
        return "That code didn't work. Check the app and try the newest code."
      case "auth/requires-recent-login":
        return "For your security, sign out and sign back in, then try again."
      case "auth/unverified-email":
        return "Verify your email first."
      case "auth/operation-not-allowed":
      case "auth/admin-restricted-operation":
        return "Two-factor sign in isn't switched on for Chronicon yet. Try again later."
      case "auth/too-many-requests":
        return "Too many tries. Wait a minute and try again."
    }
    return err.message
  }
  return err instanceof Error ? err.message : "Something went wrong."
}
