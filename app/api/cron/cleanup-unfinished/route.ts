import { getAdmin } from "@/lib/server/firebase-admin"

// Daily (vercel.json cron): deletes sign-ins that never finished sign up
// (email not verified, or no authenticator) more than 2 days after they
// were made, only if they were made after the rules started refusing
// unfinished accounts (GATE_LIVE_AT) and have no profile (users/{uid}). Such accounts
// never saved anything (firestore.rules refuse them), so this only clears
// the bare sign-in and frees the email. Accounts with a profile (members
// from before two-factor who still need to set it up) are never touched,
// nor is the dev test account.
//
// Vercel calls it with "Authorization: Bearer <CRON_SECRET>". Add
// ?dryRun=1 to only list what would be deleted.

export const runtime = "nodejs"

const GRACE_MS = 2 * 24 * 60 * 60 * 1000

/**
 * Only sign-ins made after the database started refusing unfinished
 * accounts (the "verified before saved" rules went live then) are
 * guaranteed to have saved nothing. Older accounts could hold dungeons,
 * characters and more without ever having a profile, so they're never
 * deleted here.
 */
const GATE_LIVE_AT = Date.parse("2026-12-04T09:49:20Z")

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`)
    return Response.json({ error: "Not allowed." }, { status: 401 })
  const admin = getAdmin()
  if (!admin)
    return Response.json(
      { error: "The server key isn't set up." },
      { status: 503 }
    )

  const dryRun = new URL(request.url).searchParams.get("dryRun") === "1"
  const devEmail = process.env.NEXT_PUBLIC_DEV_EMAIL ?? "dev@chronicon.test"
  const cutoff = Date.now() - GRACE_MS
  const removed: string[] = []
  let pageToken: string | undefined
  do {
    const page = await admin.auth.listUsers(1000, pageToken)
    for (const user of page.users) {
      const finished =
        user.emailVerified &&
        (user.multiFactor?.enrolledFactors.length ?? 0) > 0
      const created = Date.parse(user.metadata.creationTime)
      if (
        finished ||
        created < GATE_LIVE_AT ||
        created > cutoff ||
        user.email === devEmail
      )
        continue
      if ((await admin.db.doc(`users/${user.uid}`).get()).exists) continue
      if (!dryRun) await admin.auth.deleteUser(user.uid)
      removed.push(user.email ?? user.uid)
    }
    pageToken = page.pageToken
  } while (pageToken)

  return Response.json({
    ok: true,
    dryRun,
    [dryRun ? "wouldDelete" : "deleted"]: removed.length,
    ...(dryRun ? { accounts: removed } : {}),
  })
}
