import { FieldValue } from "firebase-admin/firestore"

import { isAdmin } from "@/lib/admins"
import { getAdmin } from "@/lib/server/firebase-admin"

// Admins only (lib/admins.ts, checked against the caller's Firebase ID
// token): list open "Can't get in?" requests, and approve (remove the
// account's second factor and backup codes) or dismiss them.

export const runtime = "nodejs"

function json(status: number, body: Record<string, unknown>) {
  return Response.json(body, { status })
}

async function requireAdmin(request: Request) {
  const admin = getAdmin()
  if (!admin)
    return { error: json(503, { error: "The server key isn't set up yet." }) }
  const token = request.headers.get("authorization")?.replace(/^Bearer /, "")
  if (!token) return { error: json(401, { error: "Sign in first." }) }
  const decoded = await admin.auth.verifyIdToken(token).catch(() => null)
  if (!decoded || !isAdmin(decoded.uid))
    return { error: json(403, { error: "Admins only." }) }
  return { admin }
}

export async function GET(request: Request) {
  const { admin, error } = await requireAdmin(request)
  if (error) return error
  const snapshot = await admin.db
    .collection("supportRequests")
    .where("status", "==", "open")
    .get()
  const requests = await Promise.all(
    snapshot.docs.map(async (d) => {
      const data = d.data()
      const user = await admin.auth.getUser(d.id).catch(() => null)
      return {
        uid: d.id,
        email: String(data.email ?? user?.email ?? ""),
        message: String(data.message ?? ""),
        createdAt: data.createdAt?.toMillis?.() ?? null,
        accountCreated: user?.metadata.creationTime ?? null,
        lastSignIn: user?.metadata.lastSignInTime ?? null,
        hasTwoFactor: (user?.multiFactor?.enrolledFactors.length ?? 0) > 0,
      }
    })
  )
  requests.sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0))
  return json(200, { requests })
}

export async function POST(request: Request) {
  const { admin, error } = await requireAdmin(request)
  if (error) return error
  const body = (await request.json().catch(() => null)) as {
    uid?: unknown
    action?: unknown
  } | null
  const uid = typeof body?.uid === "string" ? body.uid : ""
  const action = body?.action
  if (!uid || (action !== "approve" && action !== "dismiss"))
    return json(400, { error: "Bad request." })

  const ref = admin.db.doc(`supportRequests/${uid}`)
  if (action === "approve") {
    await admin.auth.updateUser(uid, { multiFactor: { enrolledFactors: null } })
    await admin.db.doc(`recovery/${uid}`).delete()
  }
  await ref.update({
    status: action === "approve" ? "approved" : "dismissed",
    resolvedAt: FieldValue.serverTimestamp(),
  })
  return json(200, { ok: true })
}
