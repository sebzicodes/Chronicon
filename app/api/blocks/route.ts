import { setBlocked } from "@/lib/server/blocks"
import { json, readBody, requireUser } from "@/lib/server/route-auth"

// POST /api/blocks { uid, block }: blocks or unblocks someone. Blocks are
// server-written; firestore.rules enforce them (no messages, invites or
// friend requests from them, and they can't open your profile).

export const runtime = "nodejs"

export async function POST(request: Request) {
  const auth = await requireUser(request)
  if ("error" in auth) return auth.error
  const body = await readBody(request)
  const uid = String(body?.uid ?? "")
  if (!uid || uid === auth.uid || uid.includes("/"))
    return json(400, { error: "Pick someone to block." })
  await setBlocked(auth.admin.db, auth.uid, uid, body?.block !== false)
  return json(200, { ok: true })
}
