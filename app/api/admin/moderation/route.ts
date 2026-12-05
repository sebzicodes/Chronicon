import {
  ADMIN_ACTIONS,
  auditLog,
  moderationQueue,
  runAdminAction,
  watchList,
  type AdminAction,
} from "@/lib/server/moderation-admin"
import { json, readBody, requireAdmin } from "@/lib/server/route-auth"

// Moderators only (admin custom claim): GET the queue, watch list and audit
// log; POST { action, path?, owner?, why } to act. See
// documentation/moderation.md, "Admin console".

export const runtime = "nodejs"

export async function GET(request: Request) {
  const auth = await requireAdmin(request)
  if ("error" in auth) return auth.error
  const [queue, watch, audit] = await Promise.all([
    moderationQueue(auth.admin.db),
    watchList(auth.admin.db),
    auditLog(auth.admin.db),
  ])
  return json(200, { queue, watch, audit })
}

export async function POST(request: Request) {
  const auth = await requireAdmin(request)
  if ("error" in auth) return auth.error
  const body = await readBody(request)
  const action = String(body?.action ?? "")
  const path = String(body?.path ?? "")
  const owner = String(body?.owner ?? "")
  if (!ADMIN_ACTIONS.includes(action as AdminAction) || (!path && !owner))
    return json(400, { error: "Pick an action." })
  try {
    await runAdminAction(auth.admin.db, auth.uid, {
      action: action as AdminAction,
      path,
      owner,
      why: String(body?.why ?? ""),
    })
  } catch (err) {
    return json(400, {
      error: err instanceof Error ? err.message : "Couldn't do that.",
    })
  }
  return json(200, { ok: true })
}
