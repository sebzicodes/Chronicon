// Rules tests for blocking and reports.   npm run test:rules
import { readFileSync } from "node:fs"
import { after, before, beforeEach, describe, it } from "node:test"

import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing"
import { doc, getDoc, setDoc } from "firebase/firestore"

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

const message = {
  type: "message",
  fromUid: "bob",
  fromName: "@bob",
  text: "hi",
  read: false,
}

describe("blocking (firestore.rules)", () => {
  it("stops a blocked person messaging, either way round", async () => {
    // Friends, so no daily limit applies.
    await seed("friendships/alice_bob", {
      members: ["alice", "bob"],
      status: "accepted",
    })
    await assertSucceeds(
      setDoc(doc(as("bob"), "users/alice/inbox/m1"), message)
    )
    await seed("blocks/alice_bob", { blocker: "alice", blocked: "bob" })
    await assertFails(setDoc(doc(as("bob"), "users/alice/inbox/m2"), message))
    await assertFails(
      setDoc(doc(as("alice"), "users/bob/inbox/m3"), {
        ...message,
        fromUid: "alice",
      })
    )
  })

  it("stops friend requests", async () => {
    await seed("blocks/alice_bob", { blocker: "alice", blocked: "bob" })
    await assertFails(
      setDoc(doc(as("bob"), "friendships/alice_bob"), {
        members: ["alice", "bob"],
        names: {},
        requester: "bob",
        status: "pending",
      })
    )
  })

  it("hides the blocker's directory listing from them", async () => {
    await seed("directory/alice", {
      displayName: "@alice",
      hiddenFrom: ["bob"],
    })
    await assertFails(getDoc(doc(as("bob"), "directory/alice")))
    await assertSucceeds(getDoc(doc(as("carol"), "directory/alice")))
  })

  it("doesn't let clients write blocks", async () => {
    await assertFails(
      setDoc(doc(as("alice"), "blocks/alice_bob"), {
        blocker: "alice",
        blocked: "bob",
      })
    )
  })
})

describe("reports (firestore.rules)", () => {
  const report = {
    reporter: "bob",
    kind: "content",
    path: "items/x",
    reason: "spam",
    note: "",
  }
  it("lets people create their own report, never read it", async () => {
    await assertSucceeds(setDoc(doc(as("bob"), "reports/bob_items~x"), report))
    await assertFails(getDoc(doc(as("bob"), "reports/bob_items~x")))
  })
  it("refuses reports filed as someone else", async () => {
    await assertFails(setDoc(doc(as("bob"), "reports/carol_items~x"), report))
  })
})

describe("suspension (firestore.rules)", () => {
  it("stops a suspended account messaging", async () => {
    await seed("accountStatus/bob", { suspended: true })
    await assertFails(
      setDoc(doc(as("bob"), "users/alice/inbox/m"), {
        type: "message",
        fromUid: "bob",
        fromName: "@bob",
        text: "hi",
        read: false,
      })
    )
  })
})
