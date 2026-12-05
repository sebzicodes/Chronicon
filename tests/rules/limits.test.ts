// Rules tests for daily limits.   npm run test:rules
import { readFileSync } from "node:fs"
import { after, before, beforeEach, describe, it } from "node:test"

import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing"
import {
  Timestamp,
  doc,
  serverTimestamp,
  setDoc,
  writeBatch,
} from "firebase/firestore"

let env: RulesTestEnvironment

function as(uid: string) {
  return env
    .authenticatedContext(uid, {
      email: `${uid}@example.com`,
      email_verified: true,
      firebase: { sign_in_provider: "password", sign_in_second_factor: "totp" },
    } as never)
    .firestore()
}

async function seed(path: string, data: Record<string, unknown>) {
  await env.withSecurityRulesDisabled((ctx) =>
    setDoc(doc(ctx.firestore(), path), data)
  )
}

before(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-chronicon",
    firestore: { rules: readFileSync("firestore.rules", "utf8") },
  })
})
after(() => env?.cleanup())
beforeEach(() => env.clearFirestore())

const friendship = {
  members: ["alice", "bob"],
  names: {},
  requester: "alice",
  status: "pending",
}

describe("daily limits (firestore.rules)", () => {
  it("needs the counter bumped in the same batch", async () => {
    const db = as("alice")
    await assertFails(setDoc(doc(db, "friendships/alice_bob"), friendship))
    const batch = writeBatch(db)
    batch.set(doc(db, "dailyCounts/alice_friend-requests"), {
      windowStart: serverTimestamp(),
      count: 1,
    })
    batch.set(doc(db, "friendships/alice_bob"), friendship)
    await assertSucceeds(batch.commit())
  })

  it("stops at the limit within a day", async () => {
    await seed("dailyCounts/alice_friend-requests", {
      windowStart: Timestamp.fromMillis(Date.now() - 60_000),
      count: 50,
    })
    const db = as("alice")
    const batch = writeBatch(db)
    batch.set(doc(db, "dailyCounts/alice_friend-requests"), {
      windowStart: Timestamp.fromMillis(Date.now() - 60_000),
      count: 51,
    })
    batch.set(doc(db, "friendships/alice_bob"), friendship)
    await assertFails(batch.commit())
  })

  it("can't reset the counter early", async () => {
    await seed("dailyCounts/alice_friend-requests", {
      windowStart: Timestamp.fromMillis(Date.now() - 60_000),
      count: 50,
    })
    await assertFails(
      setDoc(doc(as("alice"), "dailyCounts/alice_friend-requests"), {
        windowStart: serverTimestamp(),
        count: 1,
      })
    )
  })

  it("starts again after a day", async () => {
    await seed("dailyCounts/alice_friend-requests", {
      windowStart: Timestamp.fromMillis(Date.now() - 25 * 3600_000),
      count: 50,
    })
    const db = as("alice")
    const batch = writeBatch(db)
    batch.set(doc(db, "dailyCounts/alice_friend-requests"), {
      windowStart: serverTimestamp(),
      count: 1,
    })
    batch.set(doc(db, "friendships/alice_bob"), friendship)
    await assertSucceeds(batch.commit())
  })

  it("counts messages to people who aren't friends", async () => {
    const db = as("alice")
    const message = {
      type: "message",
      fromUid: "alice",
      fromName: "@alice",
      text: "hi",
      read: false,
    }
    await assertFails(setDoc(doc(db, "users/bob/inbox/m"), message))
    const batch = writeBatch(db)
    batch.set(doc(db, "dailyCounts/alice_stranger-messages"), {
      windowStart: serverTimestamp(),
      count: 1,
    })
    batch.set(doc(db, "users/bob/inbox/m"), message)
    await assertSucceeds(batch.commit())
  })
})
