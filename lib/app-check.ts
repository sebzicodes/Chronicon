"use client"

// Firebase App Check with reCAPTCHA v3 (documentation/moderation.md,
// "Limits"): proves requests come from the real Chronicon site. Off until
// NEXT_PUBLIC_RECAPTCHA_SITE_KEY is set; the server only insists on it once
// APP_CHECK_ENFORCE=1 too.

import {
  getToken,
  initializeAppCheck,
  ReCaptchaV3Provider,
  type AppCheck,
} from "firebase/app-check"

import app from "@/lib/firebase"

let appCheck: AppCheck | null | undefined

function instance() {
  if (appCheck !== undefined) return appCheck
  const key = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY
  appCheck =
    key && typeof window !== "undefined"
      ? initializeAppCheck(app, {
          provider: new ReCaptchaV3Provider(key),
          isTokenAutoRefreshEnabled: true,
        })
      : null
  return appCheck
}

/** Starts App Check (when configured), e.g. before signing up. */
export function startAppCheck() {
  instance()
}

/** Headers carrying an App Check token, or none when it's off. */
export async function appCheckHeaders(): Promise<Record<string, string>> {
  const check = instance()
  if (!check) return {}
  try {
    const { token } = await getToken(check)
    return { "X-Firebase-AppCheck": token }
  } catch {
    return {}
  }
}
