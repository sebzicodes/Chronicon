import { createHash } from "node:crypto"
import { FieldValue } from "firebase-admin/firestore"

import { firebaseConfig } from "@/lib/firebase-config"
import { getAdmin } from "@/lib/server/firebase-admin"

// Lost-phone recovery: redeems a two-factor backup code
// (lib/backup-codes.ts). The person proves their password (checked with
// Firebase, which answers "needs a second factor" when it's right) and one
// unused backup code; the code is used up and the lost authenticator is
// removed, so they can sign in and set up a new one.
//
// Brute force: 5 wrong codes lock the account's recovery for 15 minutes,
// on top of Firebase's own throttling of password checks.

export const runtime = "nodejs"

const MAX_ATTEMPTS = 5
const LOCK_MS = 15 * 60 * 1000

function json(status: number, body: Record<string, unknown>) {
  return Response.json(body, { status })
}

function normalize(code: string) {
  return code.toUpperCase().replace(/[^A-Z0-9]/g, "")
}

export async function POST(request: Request) {
  const admin = getAdmin()
  if (!admin)
    return json(503, {
      error:
        "Backup codes aren't switched on for Chronicon yet. Contact support to reset two-factor on your account.",
    })

  const body = (await request.json().catch(() => null)) as {
    email?: unknown
    password?: unknown
    code?: unknown
  } | null
  const email = typeof body?.email === "string" ? body.email.trim() : ""
  const password = typeof body?.password === "string" ? body.password : ""
  const code = typeof body?.code === "string" ? normalize(body.code) : ""
  if (!email || !password || code.length !== 10)
    return json(400, { error: "Enter one of your 10-character backup codes." })

  // 1. The password. With 2FA on, a right password comes back as "needs a
  // second factor" (mfaPendingCredential) instead of a session.
  const check = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${firebaseConfig.apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    }
  )
  const result = (await check.json().catch(() => ({}))) as {
    mfaPendingCredential?: string
    localId?: string
  }
  if (!check.ok)
    return json(401, { error: "That email and password don't match." })
  if (!result.mfaPendingCredential)
    return json(400, {
      error: "This account doesn't use two-factor, so just sign in.",
    })

  const uid = result.localId ?? (await admin.auth.getUserByEmail(email)).uid

  // 2. The code, used up in a transaction (with the attempt limit).
  const ref = admin.db.doc(`recovery/${uid}`)
  const outcome = await admin.db.runTransaction(async (tx) => {
    const snap = await tx.get(ref)
    const data = snap.data()
    if (!data || !Array.isArray(data.hashes) || typeof data.salt !== "string")
      return { status: "none" as const }
    const lockUntil = typeof data.lockUntil === "number" ? data.lockUntil : 0
    if (lockUntil > Date.now()) return { status: "locked" as const }
    const hash = createHash("sha256")
      .update(`${data.salt}:${code}`)
      .digest("hex")
    const hashes = data.hashes as string[]
    if (!hashes.includes(hash)) {
      const attempts =
        (typeof data.attempts === "number" ? data.attempts : 0) + 1
      tx.update(
        ref,
        attempts >= MAX_ATTEMPTS
          ? { attempts: 0, lockUntil: Date.now() + LOCK_MS }
          : { attempts }
      )
      return { status: "wrong" as const }
    }
    tx.update(ref, {
      hashes: hashes.filter((h) => h !== hash),
      attempts: FieldValue.delete(),
      lockUntil: FieldValue.delete(),
    })
    return { status: "ok" as const, remaining: hashes.length - 1 }
  })

  if (outcome.status === "none")
    return json(400, {
      error:
        "This account has no backup codes. Contact support to reset two-factor.",
    })
  if (outcome.status === "locked")
    return json(429, {
      error: "Too many wrong codes. Wait 15 minutes and try again.",
    })
  if (outcome.status === "wrong")
    return json(401, {
      error: "That backup code isn't right, or it's already been used.",
    })

  // 3. Remove the lost authenticator.
  await admin.auth.updateUser(uid, { multiFactor: { enrolledFactors: null } })
  return json(200, { ok: true, remaining: outcome.remaining })
}
