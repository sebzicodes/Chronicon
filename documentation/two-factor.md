# Two-factor authentication

Every account must use two-factor authentication (2FA) with an **authenticator app** (TOTP: Google Authenticator, Microsoft Authenticator, 1Password, Authy…). No SMS.

## Flows

- **Sign up:** `/start` (name, email, password) → `/security/setup` (verify email + authenticator) → `/welcome` (username, experience, city, privacy) → `/tutorial` or `/dashboard`. The account is **authenticated before it's made**: `/start` only creates the Firebase sign-in (and its display name); the `users/{uid}` profile and everything else is written on `/welcome`, which is behind the 2FA gate. Someone who stops halfway has a sign-in with no Chronicon data; signing in again with the same email and password picks up at setup.
- **Apple Passwords** (iOS 15+/macOS) works as the authenticator: the QR code (Camera) or the `otpauth://` link adds a verification code to the saved login, and the code field (`autocomplete="one-time-code"`) offers it for autofill at sign in.
- **`/security/setup`** (`app/security/setup/page.tsx`): step 1 verifies the email (Firebase requires a verified email before any second factor; a link is sent on arrival and the page polls `user.reload()` until it's clicked), step 2 shows a QR code (`qrcode` package) plus the key and an `otpauth://` link for the same phone, then asks for the first 6-digit code. Afterwards it goes to `?next=` (same-site paths only).
- **Sign in:** `/login` → password → Firebase throws `auth/multi-factor-auth-required` → the page asks for the code (`resolveTotpSignIn`).
- **Gate:** `useRequireAuth()` (used by `AppPage` and every full-screen page) sends signed-in accounts without an enrolled authenticator to `/security/setup?next=…`. Only `/security/setup` opts out (`allowWithoutTwoFactor`). Existing accounts are sent to setup on their next visit.
- **New phone:** Profile → Two-factor authentication → "Set up a new authenticator" removes the old one and goes straight to setup (Firebase may ask for a recent sign in).
- **Lost phone:** no self-service recovery yet. An admin removes the factor in the Firebase console (Authentication → user → Multi-factor), then the user sets up again on next sign in.

Helpers live in `lib/two-factor.ts`.

## Dev account

The Dev sign in account (`NEXT_PUBLIC_DEV_EMAIL`) is exempt **only under `next dev`** (`isTwoFactorExempt`), so the one-click reset keeps working. In production builds it needs 2FA like everyone else.

## Firebase project setup (one time) — done 2026-12-04

The project is on Identity Platform and TOTP is enabled (`mfa.state: ENABLED`, `adjacentIntervals: 5`). The full flow was tested against the live project (sign up, verify, enroll, password-only refused, wrong code refused, code accepted). Note an authenticator code can't be reused: signing in with the same code used to enroll, within the same 30 seconds, is refused.

1. Upgrade the project to **Firebase Authentication with Identity Platform**: Firebase console → Authentication → Settings → upgrade. (Check `subtype` below reads `IDENTITY_PLATFORM`.)
2. Enable TOTP multi-factor: there's no console toggle for TOTP, so it's set on the project config through the Identity Toolkit admin API:
   `PATCH https://identitytoolkit.googleapis.com/admin/v2/projects/chronicon-1cccd/config?updateMask=mfa`
   with body `{"mfa": {"state": "ENABLED", "providerConfigs": [{"state": "ENABLED", "totpProviderConfig": {"adjacentIntervals": 5}}]}}`
   (`adjacentIntervals` 5 accepts codes up to ~2.5 minutes off, for phones with a drifting clock). A `GET` on the same URL shows `subtype` and `mfa`.

Until both are done, setup fails with "Two-factor sign in isn't switched on", so **don't ship the gate before enabling TOTP**.

## Not enforced in Firestore rules (yet)

The requirement is enforced in the app, not in `firestore.rules`. Rules could require `request.auth.token.firebase.sign_in_second_factor` once every account has enrolled, but sign up writes the profile before 2FA setup, so that needs care.
