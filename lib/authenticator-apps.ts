// "Open my authenticator" on the 2FA code screens (components/
// authenticator-shortcut.tsx). A web page can't see which apps a phone has,
// so the user picks theirs once and it's remembered on that device.
//
// Android only: Chrome opens any installed app from an `intent:` link by its
// package name (and the Play Store page when it isn't installed). iPhones
// have no dependable link into authenticator apps from Safari (otpauth://
// opens the "add account" screen, other schemes are undocumented), so there
// the code box's own AutoFill (Passwords) is the shortcut instead.

export type AuthenticatorApp = {
  id: string
  label: string
  /** Android package name. */
  androidPackage: string
}

export const AUTHENTICATOR_APPS: AuthenticatorApp[] = [
  {
    id: "google",
    label: "Google Authenticator",
    androidPackage: "com.google.android.apps.authenticator2",
  },
  {
    id: "microsoft",
    label: "Microsoft Authenticator",
    androidPackage: "com.azure.authenticator",
  },
  { id: "authy", label: "Authy", androidPackage: "com.authy.authy" },
  { id: "2fas", label: "2FAS", androidPackage: "com.twofasapp" },
  { id: "aegis", label: "Aegis", androidPackage: "com.beemdevelopment.aegis" },
  {
    id: "bitwarden-auth",
    label: "Bitwarden Authenticator",
    androidPackage: "com.bitwarden.authenticator",
  },
  {
    id: "bitwarden",
    label: "Bitwarden",
    androidPackage: "com.x8bit.bitwarden",
  },
  {
    id: "1password",
    label: "1Password",
    androidPackage: "com.onepassword.android",
  },
]

export function authenticatorById(id: string | null) {
  return AUTHENTICATOR_APPS.find((a) => a.id === id) ?? null
}

/** Chrome on Android: launches the app (or opens its Play Store page). */
export function androidOpenUrl(app: AuthenticatorApp) {
  return `intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;package=${app.androidPackage};end`
}

const STORAGE_KEY = "chronicon.authenticatorApp"

/** The app picked on this device, if any (storage can be blocked). */
export function rememberedAuthenticator() {
  try {
    return authenticatorById(localStorage.getItem(STORAGE_KEY))
  } catch {
    return null
  }
}

export function rememberAuthenticator(id: string | null) {
  try {
    if (id) localStorage.setItem(STORAGE_KEY, id)
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Private mode etc.: it just won't be remembered.
  }
}

/** The 6-digit code in some pasted text ("123 456", "Code: 123456"). */
export function codeFromText(text: string) {
  const digits = text.replace(/\D/g, "")
  return digits.length === 6 ? digits : null
}
