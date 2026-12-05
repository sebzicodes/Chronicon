import { claimUsername } from "@/lib/server/clean-fields"
import { json, readBody, requireUser } from "@/lib/server/route-auth"

// POST /api/profile/username { username }: claims a username (the only way
// to; firestore.rules don't let clients create usernames/{name}) after the
// format, availability and word checks, and points the user's handle at it.

export const runtime = "nodejs"

export async function POST(request: Request) {
  const auth = await requireUser(request)
  if ("error" in auth) return auth.error
  const body = await readBody(request)
  const username = String(body?.username ?? "")
    .trim()
    .toLowerCase()
  const result = await claimUsername(auth.admin.db, auth.uid, username)
  return result.ok
    ? json(200, { ok: true })
    : json(result.status, { error: result.error })
}
