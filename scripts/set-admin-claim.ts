// Gives accounts the `admin: true` custom claim, which the moderation
// console (/admin/moderation, /api/admin/moderation) requires. They need to
// sign out and back in afterwards. --remove takes it away.
//
//   node --env-file=.env.local scripts/set-admin-claim.ts <uid> [<uid>…]
//   node --env-file=.env.local scripts/set-admin-claim.ts --remove <uid>

import { cert, initializeApp } from "firebase-admin/app"
import { getAuth } from "firebase-admin/auth"

const json = process.env.FIREBASE_SERVICE_ACCOUNT
if (!json) {
  console.error(
    "FIREBASE_SERVICE_ACCOUNT isn't set (use --env-file=.env.local)."
  )
  process.exit(1)
}
initializeApp({ credential: cert(JSON.parse(json)) })
const remove = process.argv.includes("--remove")
const uids = process.argv.slice(2).filter((a) => !a.startsWith("--"))
if (uids.length === 0) {
  console.error("Give at least one user id.")
  process.exit(1)
}
for (const uid of uids) {
  const user = await getAuth().getUser(uid)
  const claims = { ...(user.customClaims ?? {}) }
  if (remove) delete claims.admin
  else claims.admin = true
  await getAuth().setCustomUserClaims(uid, claims)
  console.log(`${remove ? "Removed" : "Set"} admin for ${uid}`)
}
