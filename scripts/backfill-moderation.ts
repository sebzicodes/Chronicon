// One-time backfill for the "listed" gate (documentation/moderation.md):
// runs every existing Public document through the publish logic, so it gets
// `listed`, `moderation` and `rating` before the new firestore.rules make
// unlisted public content invisible. Safe to run again (it just re-checks).
//
//   node --env-file=.env.local scripts/backfill-moderation.ts --dry-run
//   node --env-file=.env.local scripts/backfill-moderation.ts
//
// Needs FIREBASE_SERVICE_ACCOUNT (the service account JSON) in the env.

import { cert, initializeApp } from "firebase-admin/app"
import { getFirestore } from "firebase-admin/firestore"

import { fingerprintText } from "../lib/moderation/extract.ts"
import {
  DUNGEON_ENTRY_COLLECTIONS,
  PUBLISHABLE,
  decide,
  readRating,
  type PublishableKind,
} from "../lib/moderation/publishing.ts"
import { publishDocument } from "../lib/server/publish.ts"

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

const tally: Record<string, number> = {}
function count(kind: string, status: string) {
  const key = `${kind} → ${status}`
  tally[key] = (tally[key] ?? 0) + 1
}

for (const [kind, info] of Object.entries(PUBLISHABLE)) {
  const snap = await db
    .collection(info.collection)
    .where(info.visibilityField, "==", "public")
    .get()
  for (const d of snap.docs) {
    const data = d.data()
    if (dryRun) {
      const result = decide({
        text: fingerprintText(kind as never, data),
        rating: readRating(data.rating),
        wantsPublic: true,
      })
      count(kind, result.listed ? "listed" : result.status)
      if (!result.listed)
        console.log(
          `  ${kind}/${d.id}: ${result.status} (${result.reasons.join(", ")})`
        )
      continue
    }
    // Rating: general unless set (collectives have none).
    if (kind !== "collectives" && !("rating" in data))
      await d.ref.update({ rating: "general" })
    const outcome = await publishDocument(
      db,
      { kind: kind as PublishableKind, id: d.id },
      { asAdmin: true }
    )
    if (!outcome.ok) {
      count(kind, `error ${outcome.status}`)
      continue
    }
    count(kind, outcome.decision.listed ? "listed" : outcome.decision.status)
    if (!outcome.decision.listed)
      console.log(
        `  ${kind}/${d.id}: ${outcome.decision.status} (${outcome.decision.reasons.join(", ")})`
      )
  }
}

// A dungeon's own Public entries (publishing a public dungeon above already
// covered its entries; this catches the ones in private / link dungeons).
// Dungeon by dungeon: a collection-group query would need extra indexes.
const dungeons = await db.collection("dungeons").get()
for (const dungeon of dungeons.docs) {
  for (const sub of DUNGEON_ENTRY_COLLECTIONS) {
    const snap = await dungeon.ref
      .collection(sub)
      .where("visibility", "==", "public")
      .get()
    for (const d of snap.docs) {
      const data = d.data()
      if (data.listed === true) continue
      if (dryRun) {
        const result = decide({
          text: fingerprintText("dungeon-entry", data),
          rating: "general",
          wantsPublic: true,
        })
        count(`dungeon ${sub}`, result.listed ? "listed" : result.status)
        continue
      }
      const outcome = await publishDocument(
        db,
        { kind: "dungeon-entry", id: `${dungeon.id}/${sub}/${d.id}` },
        { asAdmin: true }
      )
      count(
        `dungeon ${sub}`,
        outcome.ok
          ? outcome.decision.listed
            ? "listed"
            : outcome.decision.status
          : `error ${outcome.status}`
      )
    }
  }
}

console.log(dryRun ? "\nDry run (nothing written):" : "\nDone:")
for (const [key, n] of Object.entries(tally).sort())
  console.log(`  ${key}: ${n}`)
if (Object.keys(tally).length === 0) console.log("  No public content found.")
