import { syncDirectoryEntry } from "@/lib/server/clean-fields"
import { json, requireUser } from "@/lib/server/route-auth"

// POST /api/profile/directory: rebuilds the caller's public directory
// listing from their profile (server-only to write), refusing public
// profiles whose username, bio, tags or links aren't clean.

export const runtime = "nodejs"

export async function POST(request: Request) {
  const auth = await requireUser(request)
  if ("error" in auth) return auth.error
  const result = await syncDirectoryEntry(auth.admin.db, auth.uid)
  return result.ok
    ? json(200, { ok: true })
    : json(result.status, { error: result.error })
}
