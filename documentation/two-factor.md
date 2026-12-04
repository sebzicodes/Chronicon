# Two-factor authentication

Every account must use two-factor authentication (2FA) with an **authenticator app** (TOTP: Google Authenticator, Microsoft Authenticator, 1Password, Authy…). No SMS.

## Flows

- **Sign up:** `/start` (name, email, password) → `/welcome` (username, experience, city, privacy) → `/security/setup` → `/tutorial` or `/dashboard`.
- **`/security/setup`** (`app/security/setup/page.tsx`): step 1 verifies the email (Firebase requires a verified email before any second factor; a link is sent on arrival and the page polls `user.reload()` until it's clicked), step 2 shows a QR code (`qrcode` package) plus the key and an `otpauth://` link for the same phone, then asks for the first 6-digit code. Afterwards it goes to `?next=` (same-site paths only).
- **Sign in:** `/login` → password → Firebase throws `auth/multi-factor-auth-required` → the page asks for the code (`resolveTotpSignIn`).
- **Gate:** `useRequireAuth()` (used by `AppPage` and every full-screen page) sends signed-in accounts without an enrolled authenticator to `/security/setup?next=…`. Only `/welcome` and `/security/setup` opt out (`allowWithoutTwoFactor`). Existing accounts are sent to setup on their next visit.
- **New phone:** Profile → Two-factor authentication → "Set up a new authenticator" removes the old one and goes straight to setup (Firebase may ask for a recent sign in).
- **Lost phone:** no self-service recovery yet. An admin removes the factor in the Firebase console (Authentication → user → Multi-factor), then the user sets up again on next sign in.

Helpers live in `lib/two-factor.ts`.

## Dev account

The Dev sign in account (`NEXT_PUBLIC_DEV_EMAIL`) is exempt **only under `next dev`** (`isTwoFactorExempt`), so the one-click reset keeps working. In production builds it needs 2FA like everyone else.

## Firebase project setup (one time)

1. Upgrade the project to **Firebase Authentication with Identity Platform**: Firebase console → Authentication → Settings → upgrade. (Check `subtype` below reads `IDENTITY_PLATFORM`.)
2. Enable TOTP multi-factor: there's no console toggle for TOTP, so it's set on the project config through the Identity Toolkit admin API:
   `PATCH https://identitytoolkit.googleapis.com/admin/v2/projects/chronicon-1cccd/config?updateMask=mfa`
   with body `{"mfa": {"state": "ENABLED", "providerConfigs": [{"state": "ENABLED", "totpProviderConfig": {"adjacentIntervals": 5}}]}}`
   (`adjacentIntervals` 5 accepts codes up to ~2.5 minutes off, for phones with a drifting clock). A `GET` on the same URL shows `subtype` and `mfa`.

Until both are done, setup fails with "Two-factor sign in isn't switched on", so **don't ship the gate before enabling TOTP**.

## Not enforced in Firestore rules (yet)

The requirement is enforced in the app, not in `firestore.rules`. Rules could require `request.auth.token.firebase.sign_in_second_factor` once every account has enrolled, but sign up writes the profile before 2FA setup, so that needs care.
