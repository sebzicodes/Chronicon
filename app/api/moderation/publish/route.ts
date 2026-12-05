import {
  publishDocument,
  publishingBlocked,
  takeNewPublicSlot,
  takePublishSlot,
} from "@/lib/server/publish"
import { json, requireUser } from "@/lib/server/route-auth"
import { PUBLISHABLE, type PublishableKind } from "@/lib/moderation/publishing"

// POST /api/moderation/publish { kind, id, makePublic? }: the only way
// anything gets `listed` (shown in Browse, Player-made, Discover). The text
// is read here with firebase-admin, never taken from the request. See
// documentation/moderation.md.

export const runtime = "nodejs"

const KINDS = new Set<string>([...Object.keys(PUBLISHABLE), "dungeon-entry"])

export async function POST(request: Request) {
  const auth = await requireUser(request)
  if ("error" in auth) return auth.error
  const { admin, uid } = auth

  const body = (await request.json().catch(() => null)) as {
    kind?: unknown
    id?: unknown
    makePublic?: unknown
  } | null
  const kind = typeof body?.kind === "string" ? body.kind : ""
  const id = typeof body?.id === "string" ? body.id : ""
  if (!KINDS.has(kind) || !id || id.length > 300)
    return json(400, { error: "Nothing to publish." })

  const blocked = await publishingBlocked(admin.db, uid)
  if (blocked) return json(403, { error: blocked })
  if (!(await takePublishSlot(admin.db, uid)))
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
    {
      uid: uid,
      allowNewListing: () => takeNewPublicSlot(admin.db, uid),
    }
  )
  if (!outcome.ok) return json(outcome.status, { error: outcome.error })
  return json(200, {
    ...outcome.decision,
    hiddenEntries: outcome.hiddenEntries,
  })
}
