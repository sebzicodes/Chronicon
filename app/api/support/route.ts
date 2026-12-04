import { FieldValue } from "firebase-admin/firestore"

import { ADMIN_UIDS } from "@/lib/admins"
import { firebaseConfig } from "@/lib/firebase-config"
import { getAdmin } from "@/lib/server/firebase-admin"

// "Can't get in?": someone who knows their password but has lost their
// authenticator (and backup codes) asks for a two-factor reset. The password
// is checked first, so strangers can't file requests. The request lands at
// supportRequests/{uid} (server-only) and as a note in each admin's inbox;
// an admin approves it on /admin/support.

export const runtime = "nodejs"

const MESSAGE_MAX = 1000

function json(status: number, body: Record<string, unknown>) {
  return Response.json(body, { status })
}

export async function POST(request: Request) {
  const admin = getAdmin()
  if (!admin)
    return json(503, {
      error:
        "Support requests aren't switched on yet. Please email the Chronicon team directly.",
    })

  const body = (await request.json().catch(() => null)) as {
    email?: unknown
    password?: unknown
    message?: unknown
  } | null
  const email = typeof body?.email === "string" ? body.email.trim() : ""
  const password = typeof body?.password === "string" ? body.password : ""
  const message =
    typeof body?.message === "string"
      ? body.message.trim().slice(0, MESSAGE_MAX)
      : ""
  if (!email || !password)
    return json(400, { error: "Sign in with your email and password first." })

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
      error: "This account doesn't need a code, so just sign in.",
    })
  const uid = result.localId ?? (await admin.auth.getUserByEmail(email)).uid

  // One open request per account.
  const ref = admin.db.doc(`supportRequests/${uid}`)
  const existing = (await ref.get()).data()
  if (existing?.status === "open")
    return json(200, { ok: true, alreadyOpen: true })

  await ref.set({
    uid,
    email,
    message,
    status: "open",
    createdAt: FieldValue.serverTimestamp(),
  })
  await Promise.all(
    ADMIN_UIDS.map((adminUid) =>
      admin.db.collection(`users/${adminUid}/inbox`).add({
        type: "message",
        fromUid: "chronicon-support",
        fromName: "Chronicon support",
        text: `${email} can't get in (lost their authenticator).${
          message ? ` They wrote: "${message}"` : ""
        } Review it in Settings → Support requests.`.slice(0, 1000),
        read: false,
        createdAt: FieldValue.serverTimestamp(),
      })
    )
  )
  return json(200, { ok: true })
}
