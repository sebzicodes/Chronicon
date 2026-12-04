// Backup codes for two-factor authentication (lost phone). Ten one-time
// codes are made in the browser and shown once; only salted SHA-256 hashes
// are stored, at `recovery/{uid}` (owner-only in firestore.rules). A code is
// redeemed by the server route app/api/recover, which checks the password
// and the code, then removes the lost authenticator so the person can sign
// in and set up a new one. See documentation/two-factor.md.

import { doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore"
import { useEffect, useState } from "react"

import { db } from "@/lib/firebase"

export const BACKUP_CODE_COUNT = 10

// No 0/O/1/I/L, so codes are easy to read and type.
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"

/** "ABCDE-FGHJK": 10 characters, about 50 bits each. */
function makeCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(10))
  const chars = Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length])
  return `${chars.slice(0, 5).join("")}-${chars.slice(5).join("")}`
}

/** Same rule as the server: uppercase, letters and digits only. */
export function normalizeBackupCode(code: string) {
  return code.toUpperCase().replace(/[^A-Z0-9]/g, "")
}

async function hash(salt: string, code: string) {
  const data = new TextEncoder().encode(`${salt}:${normalizeBackupCode(code)}`)
  const digest = await crypto.subtle.digest("SHA-256", data)
  return Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, "0")
  ).join("")
}

/**
 * Makes a fresh set of codes, replacing any old ones (which stop working),
 * and returns them to show once.
 */
export async function createBackupCodes(uid: string) {
  const codes = Array.from({ length: BACKUP_CODE_COUNT }, makeCode)
  const salt = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
    b.toString(16).padStart(2, "0")
  ).join("")
  const hashes = await Promise.all(codes.map((c) => hash(salt, c)))
  await setDoc(doc(db, "recovery", uid), {
    salt,
    hashes,
    createdAt: serverTimestamp(),
  })
  return codes
}

/** How many unused backup codes the user has: null while loading. */
export function useBackupCodesLeft(uid: string) {
  const [state, setState] = useState<{ uid: string; left: number } | null>(null)
  useEffect(() => {
    return onSnapshot(
      doc(db, "recovery", uid),
      (snapshot) => {
        const hashes = snapshot.data()?.hashes
        setState({ uid, left: Array.isArray(hashes) ? hashes.length : 0 })
      },
      () => setState({ uid, left: 0 })
    )
  }, [uid])
  return state?.uid === uid ? state.left : null
}

/**
 * Signed out, at the code step of sign in: asks the server to check the
 * password and a backup code and, if both are right, remove the lost
 * authenticator. Throws a readable error otherwise.
 */
export async function redeemBackupCode(
  email: string,
  password: string,
  code: string
) {
  const response = await fetch("/api/recover", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, code }),
  })
  const body = (await response.json().catch(() => ({}))) as {
    error?: string
    remaining?: number
  }
  if (!response.ok) throw new Error(body.error ?? "Couldn't use that code.")
  return body.remaining ?? 0
}
