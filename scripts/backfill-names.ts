// One-time backfill for always-clean fields (documentation/moderation.md):
// stamps `checkedNames` on existing dungeons, characters and collectives
// (needed for invites and party joins under the new firestore.rules) and
// rebuilds every public profile's directory listing on the server. Reports
// anything refused (and usernames that wouldn't pass) instead of changing
// it. Safe to run again.
//
//   node --env-file=.env.local scripts/backfill-names.ts --dry-run
//   node --env-file=.env.local scripts/backfill-names.ts

import { cert, initializeApp } from "firebase-admin/app"
import { getFirestore } from "firebase-admin/firestore"

import { alwaysCleanError } from "../lib/moderation/filter.ts"
import {
  NAMED_KINDS,
  checkNames,
  syncDirectoryEntry,
  type NamedKind,
} from "../lib/server/clean-fields.ts"

const dryRun = process.argv.includes("--dry-run")
const json = process.env.FIREBASE_SERVICE_ACCOUNT
if (!json) {
  console.error(
    "FIREBASE_SERVICE_ACCOUNT isn't set (use --env-file=.env.local)."
  )
  process.exit(1)
}
initializeApp({ credential: cert(JSON.parse(json)) })
const db = getFirestore()

for (const [kind, info] of Object.entries(NAMED_KINDS)) {
  let ok = 0
  const refused: string[] = []
  for (const d of (await db.collection(kind).get()).docs) {
    const text = info.fields.map((f) => String(d.get(f) ?? "")).join("\n")
    if (dryRun) {
      if (alwaysCleanError(text)) refused.push(`${d.id} (${d.get("name")})`)
      else ok++
      continue
    }
    const result = await checkNames(db, kind as NamedKind, d.id, null)
    if (result.ok) ok++
    else refused.push(`${d.id} (${d.get("name")})`)
  }
  console.log(
    `${kind}: ${ok} clean${refused.length ? `, refused: ${refused.join("; ")}` : ""}`
  )
}

let listed = 0
const notListed: string[] = []
for (const user of (await db.collection("users").get()).docs) {
  const username = String(user.get("username") ?? "")
  if (username && alwaysCleanError(username))
    console.log(`  username needs changing: ${user.id} (@${username})`)
  if (user.get("visibility") !== "public") continue
  if (dryRun) {
    listed++
    continue
  }
  const result = await syncDirectoryEntry(db, user.id)
  if (result.ok) listed++
  else notListed.push(user.id)
}
console.log(
  `directory: ${listed} public profiles ${dryRun ? "to rebuild" : "rebuilt"}${notListed.length ? `, refused: ${notListed.join(", ")}` : ""}`
)
console.log(dryRun ? "(dry run: nothing written)" : "Done.")
