import { getAdmin } from "@/lib/server/firebase-admin"
import {
  publishDocument,
  publishingBlocked,
  takePublishSlot,
} from "@/lib/server/publish"
import { PUBLISHABLE, type PublishableKind } from "@/lib/moderation/publishing"

// POST /api/moderation/publish { kind, id, makePublic? }: the only way
// anything gets `listed` (shown in Browse, Player-made, Discover). The text
// is read here with firebase-admin, never taken from the request. See
// documentation/moderation.md.

export const runtime = "nodejs"

function json(status: number, body: Record<string, unknown>) {
  return Response.json(body, { status })
}

const KINDS = new Set<string>([...Object.keys(PUBLISHABLE), "dungeon-entry"])

export async function POST(request: Request) {
  const admin = getAdmin()
  if (!admin)
    return json(503, { error: "Publishing isn't switched on on this server." })

  const token = request.headers.get("authorization")?.replace(/^Bearer /, "")
  const decoded = token
    ? await admin.auth.verifyIdToken(token).catch(() => null)
    : null
  if (!decoded) return json(401, { error: "Sign in first." })

  const body = (await request.json().catch(() => null)) as {
    kind?: unknown
    id?: unknown
    makePublic?: unknown
  } | null
  const kind = typeof body?.kind === "string" ? body.kind : ""
  const id = typeof body?.id === "string" ? body.id : ""
  if (!KINDS.has(kind) || !id || id.length > 300)
    return json(400, { error: "Nothing to publish." })

  const blocked = await publishingBlocked(admin.db, decoded.uid)
  if (blocked) return json(403, { error: blocked })
  if (!(await takePublishSlot(admin.db, decoded.uid)))
    return json(429, {
      error: "You've published a lot in the last hour. Try again later.",
    })

  const outcome = await publishDocument(
    admin.db,
    {
      kind: kind as PublishableKind,
      id,
      makePublic: body?.makePublic === true,
    },
    { uid: decoded.uid }
  )
  if (!outcome.ok) return json(outcome.status, { error: outcome.error })
  return json(200, {
    ...outcome.decision,
    hiddenEntries: outcome.hiddenEntries,
  })
}
