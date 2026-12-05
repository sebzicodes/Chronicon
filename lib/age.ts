// Ages (documentation/moderation.md, "Teen protections"). Chronicon is 13+
// (US COPPA). The date of birth is asked once on /welcome and never stored:
// only the band is (`users/{uid}.ageBand`).

export type AgeBand = "13-17" | "18+"

export const MIN_AGE = 13

/** Whole years old on `today` for a YYYY-MM-DD date of birth, or null. */
export function ageOn(dob: string, today = new Date()) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dob)
  if (!match) return null
  const [year, month, day] = match.slice(1).map(Number)
  const born = new Date(year, month - 1, day)
  if (born.getMonth() !== month - 1 || born > today) return null
  let age = today.getFullYear() - year
  if (
    today.getMonth() < month - 1 ||
    (today.getMonth() === month - 1 && today.getDate() < day)
  )
    age--
  return age < 120 ? age : null
}

export function ageBandFor(age: number): AgeBand | null {
  if (age < MIN_AGE) return null
  return age < 18 ? "13-17" : "18+"
}

export function readAgeBand(value: unknown): AgeBand | null {
  return value === "13-17" || value === "18+" ? value : null
}

const UNDERAGE_KEY = "chronicon.underage"

/** This device turned away someone under 13 (so sign-up stays closed). */
export function markUnderage() {
  try {
    localStorage.setItem(UNDERAGE_KEY, "1")
  } catch {}
}

export function wasUnderage() {
  try {
    return localStorage.getItem(UNDERAGE_KEY) === "1"
  } catch {
    return false
  }
}
