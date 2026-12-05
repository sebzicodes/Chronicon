import "server-only"

import { getAdmin } from "@/lib/server/firebase-admin"

export function json(status: number, body: Record<string, unknown>) {
  return Response.json(body, { status })
}

/**
 * For API routes called by the signed-in app: firebase-admin plus the
 * caller's uid from their ID token (Authorization: Bearer …), or the error
 * response to return.
 */
export async function requireUser(request: Request) {
  const admin = getAdmin()
  if (!admin)
    return {
      error: json(503, { error: "This isn't switched on on this server." }),
    }
  const token = request.headers.get("authorization")?.replace(/^Bearer /, "")
  const decoded = token
    ? await admin.auth.verifyIdToken(token).catch(() => null)
    : null
  if (!decoded) return { error: json(401, { error: "Sign in first." }) }
  // App Check (documentation/moderation.md, "Limits"): only once it's set
  // up and APP_CHECK_ENFORCE=1.
  if (process.env.APP_CHECK_ENFORCE === "1") {
    const appToken = request.headers.get("x-firebase-appcheck")
    const valid = appToken
      ? await admin.appCheck.verifyToken(appToken).catch(() => null)
      : null
    if (!valid)
      return {
        error: json(401, {
          error: "Couldn't verify this app. Reload the page and try again.",
        }),
      }
  }
  return { admin, uid: decoded.uid, token: decoded }
}

/**
 * Like requireUser, but only for moderators: the `admin: true` custom claim
 * on their account (scripts/set-admin-claim.ts). Sign out and back in after
 * it's set, so the token carries it.
 */
export async function requireAdmin(request: Request) {
  const auth = await requireUser(request)
  if ("error" in auth) return auth
  if (auth.token.admin !== true)
    return { error: json(403, { error: "Moderators only." }) }
  return auth
}

/** The JSON body, or null. */
export async function readBody(request: Request) {
  return (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null
}
