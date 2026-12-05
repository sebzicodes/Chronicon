// Admin console actions (lib/server/moderation-admin.ts) against the
// Firestore emulator.   npm run test:rules
import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { clearEmulator } from "./emulator.ts"
import { deleteApp, initializeApp, type App } from "firebase-admin/app"
import { getFirestore, type Firestore } from "firebase-admin/firestore"

import {
  moderationQueue,
  runAdminAction,
} from "../../lib/server/moderation-admin.ts"
import { publishingBlocked } from "../../lib/server/publish.ts"
import { fileReport } from "../../lib/server/reports.ts"

let app: App
let db: Firestore

before(async () => {
  await clearEmulator()
  app = initializeApp({ projectId: "demo-chronicon" }, "admin-test")
  db = getFirestore(app)
})
after(() => deleteApp(app))

async function reportedItem(id: string, owner = "alice") {
  await db.doc(`items/${id}`).set({
    owner,
    name: "Lantern",
    visibility: "public",
    listed: true,
    moderation: { status: "approved" },
  })
  await fileReport(db, "kid", {
    kind: "content",
    path: `items/${id}`,
    reason: "minor-safety",
    note: "",
  })
}

describe("admin actions", () => {
  it("puts a child's-safety report first in the queue", async () => {
    await reportedItem("q1")
    const queue = await moderationQueue(db)
    assert.equal(queue[0].minorSafety, true)
  })

  it("approve relists it and resolves the reports", async () => {
    await reportedItem("ok")
    await runAdminAction(db, "admin", {
      action: "approve",
      path: "items/ok",
      why: "fine",
    })
    const snap = await db.doc("items/ok").get()
    assert.equal(snap.get("listed"), true)
    assert.equal(snap.get("moderation.hold"), false)
    const queue = await moderationQueue(db)
    assert.ok(!queue.some((i) => i.path === "items/ok"))
    const log = await db
      .collection("auditLog")
      .where("path", "==", "items/ok")
      .get()
    assert.equal(log.size, 1)
  })

  it("three removals stop the owner publishing", async () => {
    for (const id of ["r1", "r2", "r3"]) {
      await reportedItem(id, "spammer")
      await runAdminAction(db, "admin", {
        action: "remove",
        path: `items/${id}`,
        why: "spam",
      })
    }
    assert.equal(
      (await db.doc("items/r1").get()).get("moderation.status"),
      "removed"
    )
    assert.ok(await publishingBlocked(db, "spammer"))
  })

  it("restores a held post on approve", async () => {
    await db.doc("collectives/c/posts/p").set({ from: "bob", text: "hello" })
    await fileReport(db, "kid", {
      kind: "post",
      path: "collectives/c/posts/p",
      reason: "minor-safety",
      note: "",
    })
    assert.equal((await db.doc("collectives/c/posts/p").get()).exists, false)
    await runAdminAction(db, "admin", {
      action: "approve",
      path: "collectives/c/posts/p",
      why: "",
    })
    assert.equal(
      (await db.doc("collectives/c/posts/p").get()).get("text"),
      "hello"
    )
  })
})
