# Two-factor authentication

Every account must use two-factor authentication (2FA) with an **authenticator app** (TOTP: Google Authenticator, Microsoft Authenticator, 1Password, Authy…). No SMS.

## Flows

- **Sign up:** `/start` (name, email, password) → `/security/setup` (verify email + authenticator) → `/welcome` (username, experience, city, privacy) → `/tutorial` or `/dashboard`. The account is **authenticated before it's made**: `/start` only creates the Firebase sign-in (and its display name); the `users/{uid}` profile and everything else is written on `/welcome`, which is behind the 2FA gate. Someone who stops halfway has a sign-in with no Chronicon data; signing in again with the same email and password picks up at setup.
- **Apple Passwords** (iOS 15+/macOS) works as the authenticator: the QR code (Camera) or the `otpauth://` link adds a verification code to the saved login, and the code field (`autocomplete="one-time-code"`) offers it for autofill at sign in.
- **`/security/setup`** (`app/security/setup/page.tsx`): step 1 verifies the email (Firebase requires a verified email before any second factor; a link is sent on arrival and the page polls `user.reload()` until it's clicked), step 2 adapts to the device. **On a phone** the main action is one **"Add to my authenticator"** button (the `otpauth://` link: opens Passwords on iPhone, the authenticator app on Android, already filled in), with a **Copy setup key** fallback (grouped for reading) and the QR code hidden behind "Setting up on another device?". **On a computer** the QR code (`qrcode` package) comes first ("point your phone's Camera at it"), plus the link and Copy key. Then the first 6-digit code, which submits itself once 6 digits are in (also at sign in). Afterwards it goes to `?next=` (same-site paths only).
- **Sign in:** `/login` → password → Firebase throws `auth/multi-factor-auth-required` → the page asks for the code (`resolveTotpSignIn`).
- **Gate:** `useRequireAuth()` (used by `AppPage` and every full-screen page) sends signed-in accounts without an enrolled authenticator to `/security/setup?next=…`. Only `/security/setup` opts out (`allowWithoutTwoFactor`). Existing accounts are sent to setup on their next visit.
- **New phone:** Profile → Two-factor authentication → "Set up a new authenticator" removes the old one and goes straight to setup (Firebase may ask for a recent sign in).
- **Backup codes (lost phone):** setup ends with step 3, ten one-time codes (`ABCDE-FGHJK`, about 50 bits each, from an alphabet without 0/O/1/I/L) shown once with Copy / Download (`components/backup-codes-panel.tsx`). Only salted SHA-256 hashes are stored, at `recovery/{uid}` (`lib/backup-codes.ts`; owner reads to count, and replaces the whole set). Profile → Two-factor shows how many are left and **Make new codes** (old ones stop working).
- **Using one:** at sign in, the code screen has "Lost your phone? Use a backup code". The browser posts email + password + code to `app/api/recover` (server, `firebase-admin`): it checks the password with Firebase (a right password with 2FA on comes back as `mfaPendingCredential`), uses up the code in a transaction (5 wrong codes lock recovery for 15 minutes), and removes the account's second factor. The browser then signs in with the password and goes to setup for the new phone (and new codes).
- **Can't get in? (lost phone and codes):** the sign-in code and backup-code screens have **"Can't get in?"**: the person writes what happened and sends it. `app/api/support` checks their password first (no spam from strangers), stores `supportRequests/{uid}` (server-only; one open request per account) and drops a note from "Chronicon support" (`fromUid: "chronicon-support"`) in each admin's inbox. Admins (`lib/admins.ts`) see **Settings → Support requests** (`/admin/support`, backed by `app/api/admin/support`, which verifies the caller's ID token): **Approve** removes the account's second factor and backup codes, **Dismiss** closes it, **Email them** opens a ready-made email. Approve only once you're sure it's really them. After approval they sign in with their password and set up a new phone.
- **Fallback:** an admin can also remove the factor in the Firebase console (Authentication → user → Multi-factor).

### The server key (one time)

`app/api/recover` signs in to Firebase as the project's **service account**, a secret key:

1. Firebase console → ⚙️ Project settings → **Service accounts** → **Generate new private key** (downloads a JSON file). Keep it secret; never commit it (`.gitignore` blocks the usual file names).
2. Put the whole JSON, on one line, in the `FIREBASE_SERVICE_ACCOUNT` environment variable: in `.env.local` for `next dev`, and in Vercel → Project → Settings → Environment Variables for the live site (then redeploy).

Without it the route answers "Backup codes aren't switched on yet" (codes can still be made; they work once the key is set). `lib/server/firebase-admin.ts` reads it.

Helpers live in `lib/two-factor.ts`.

## Help for people new to authenticators

`components/authenticator-help.tsx` shows step-by-step instructions for the device in hand (detected; tabs for iPhone, Android, Mac, Windows/other): setting it up (iPhone/Mac: the built-in Passwords app via Camera or the otpauth link; Android: Google Authenticator from the Play Store; no phone: a password manager's TOTP field) and finding the code at sign in. It's on the sign-up page (collapsed heads-up), the setup screen (open), and the sign-in code screen (collapsed "Where do I find my code?").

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

## Enforced in Firestore rules

`signedIn()` in `firestore.rules` (used by every rule) requires `email_verified == true` **and** a two-factor sign-in (`request.auth.token.firebase.sign_in_second_factor`). Firebase adds that claim to the token right after enrollment (tested), so the user can save their profile on `/welcome` straight after setup. Until both steps are done an account can't read or write anything, so **nothing is saved for an unfinished sign up**: only the bare Firebase sign-in exists (needed to send the verification email and attach the authenticator). Members from before 2FA keep their data but can't reach it until they finish setup (the app sends them there).

Exception: the dev test account (`dev@chronicon.test`, Dev sign in under `next dev` only; its password is only in `.env.local`).

Tests that use throwaway accounts must now verify the email and enroll an authenticator before touching Firestore.

**Cleanup of unfinished sign-ups:** a daily Vercel cron (`vercel.json`, 09:17 UTC) calls `app/api/cron/cleanup-unfinished`, which deletes sign-ins that are unfinished (email not verified or no authenticator), more than 2 days old, created **after the rules gate went live** (`GATE_LIVE_AT`, 2026-12-04 09:49 UTC), and with no profile; never the dev account. Older accounts are never touched: before the gate, people could own dungeons and characters without a profile doc (a preview showed this rule protects two admin accounts and another member). Needs `CRON_SECRET` (any long random string) and `FIREBASE_SERVICE_ACCOUNT` in Vercel; Vercel sends the secret as `Authorization: Bearer …`. Add `?dryRun=1` to list what it would delete without deleting.
