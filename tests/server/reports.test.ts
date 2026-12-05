// Auto-hide thresholds (lib/server/reports.ts) against the Firestore
// emulator with firebase-admin.   npm run test:rules
import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { clearEmulator } from "./emulator.ts"
import { deleteApp, initializeApp, type App } from "firebase-admin/app"
import { getFirestore, type Firestore } from "firebase-admin/firestore"

import { fileReport } from "../../lib/server/reports.ts"

let app: App
let db: Firestore

before(async () => {
  await clearEmulator()
  app = initializeApp({ projectId: "demo-chronicon" }, "reports-test")
  db = getFirestore(app)
})
after(() => deleteApp(app))

async function item(id: string) {
  await db.doc(`items/${id}`).set({
    owner: "alice",
    name: "Lantern",
    visibility: "public",
    listed: true,
    moderation: { status: "approved" },
  })
}

describe("reports", () => {
  it("hides content once 3 different people report it", async () => {
    await item("three")
    for (const [i, reporter] of ["b", "c"].entries()) {
      const r = await fileReport(db, reporter, {
        kind: "content",
        path: "items/three",
        reason: "spam",
        note: String(i),
      })
      assert.ok(r.ok && !r.hidden)
    }
    // The same person again doesn't count twice.
    const again = await fileReport(db, "c", {
      kind: "content",
      path: "items/three",
      reason: "spam",
      note: "",
    })
    assert.ok(again.ok && !again.hidden)
    const third = await fileReport(db, "d", {
      kind: "content",
      path: "items/three",
      reason: "hateful",
      note: "",
    })
    assert.ok(third.ok && third.hidden)
    const snap = await db.doc("items/three").get()
    assert.equal(snap.get("listed"), false)
    assert.equal(snap.get("moderation.hold"), true)
  })

  it("hides at once for a child's safety", async () => {
    await item("minor")
    const r = await fileReport(db, "b", {
      kind: "content",
      path: "items/minor",
      reason: "minor-safety",
      note: "",
    })
    assert.ok(r.ok && r.hidden)
  })

  it("refuses reporting your own things", async () => {
    await item("mine")
    const r = await fileReport(db, "alice", {
      kind: "content",
      path: "items/mine",
      reason: "spam",
      note: "",
    })
    assert.equal(r.ok, false)
  })
})
