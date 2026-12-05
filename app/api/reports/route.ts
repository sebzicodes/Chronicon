import { DAY, takeSlot } from "@/lib/server/limits"
import { openQueueSize } from "@/lib/server/moderation-admin"
import { notifyModerators } from "@/lib/server/notify"
import {
  fileReport,
  isReportReason,
  type ReportKind,
} from "@/lib/server/reports"
import { json, readBody, requireUser } from "@/lib/server/route-auth"

// POST /api/reports { kind, path, reason, note? }: files a report (one per
// person per thing) and hides the thing at 3 reporters, or 1 for minor
// safety. See documentation/moderation.md.

export const runtime = "nodejs"

const KINDS = new Set<string>([
  "content",
  "dungeon-entry",
  "profile",
  "photo",
  "post",
  "message",
])

/** Reports one account can file a day. */
const REPORTS_PER_DAY = 30

export async function POST(request: Request) {
  const auth = await requireUser(request)
  if ("error" in auth) return auth.error
  const body = await readBody(request)
  const kind = String(body?.kind ?? "")
  const path = String(body?.path ?? "")
  const reason = body?.reason
  if (!KINDS.has(kind) || !path || path.length > 300 || !isReportReason(reason))
    return json(400, { error: "Pick what's wrong with it." })
  if (
    !(await takeSlot(auth.admin.db, auth.uid, "reports", REPORTS_PER_DAY, DAY))
  )
    return json(429, { error: "You've sent a lot of reports today." })

  const result = await fileReport(auth.admin.db, auth.uid, {
    kind: kind as ReportKind,
    path,
    reason,
    note: String(body?.note ?? ""),
  })
  if (!result.ok) return json(result.status, { error: result.error })
  if (result.minorSafety)
    await notifyModerators(
      auth.admin.db,
      `🚨 Minor-safety report on ${path}. It's hidden until you review it at /admin/moderation.`
    )
  // Once, as the queue goes over 10.
  else if (result.hidden && (await openQueueSize(auth.admin.db)) === 11)
    await notifyModerators(
      auth.admin.db,
      "The moderation queue has more than 10 things waiting: /admin/moderation."
    )
  return json(200, { hidden: result.hidden })
}
