import {
  NAMED_KINDS,
  checkNames,
  type NamedKind,
} from "@/lib/server/clean-fields"
import { json, readBody, requireUser } from "@/lib/server/route-auth"

// POST /api/moderation/check-names { kind, id }: checks a dungeon's,
// character's or collective's always-public text and stamps `checkedNames`,
// which firestore.rules require for invites and party joins.

export const runtime = "nodejs"

export async function POST(request: Request) {
  const auth = await requireUser(request)
  if ("error" in auth) return auth.error
  const body = await readBody(request)
  const kind = String(body?.kind ?? "")
  const id = String(body?.id ?? "")
  if (!(kind in NAMED_KINDS) || !id || id.includes("/"))
    return json(400, { error: "Nothing to check." })
  const result = await checkNames(
    auth.admin.db,
    kind as NamedKind,
    id,
    auth.uid
  )
  return result.ok
    ? json(200, { ok: true })
    : json(result.status, { error: result.error })
}
