// Rules tests for teen protections.   npm run test:rules
import { readFileSync } from "node:fs"
import { after, before, beforeEach, describe, it } from "node:test"

import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing"
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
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
beforeEach(async () => {
  await env.clearFirestore()
  await seed("users/teen", {
    displayName: "T",
    bio: "",
    tags: [],
    ageBand: "13-17",
  })
  await seed("users/adult", {
    displayName: "A",
    bio: "",
    tags: [],
    ageBand: "18+",
  })
})

const message = (from: string) => ({
  type: "message",
  fromUid: from,
  fromName: `@${from}`,
  text: "hi",
  read: false,
})

describe("teen protections (firestore.rules)", () => {
  it("only friends can message a teen", async () => {
    await assertFails(
      setDoc(doc(as("adult"), "users/teen/inbox/m"), message("adult"))
    )
    await assertSucceeds(
      setDoc(doc(as("adult"), "users/teen/inbox/f"), {
        ...message("adult"),
        type: "friend-request",
      })
    )
    await seed("friendships/adult_teen", {
      members: ["adult", "teen"],
      status: "accepted",
    })
    await assertSucceeds(
      setDoc(doc(as("adult"), "users/teen/inbox/m2"), message("adult"))
    )
  })

  it("teens can open their messages to everyone", async () => {
    await seed("users/teen", {
      displayName: "T",
      bio: "",
      tags: [],
      ageBand: "13-17",
      openMessages: true,
    })
    // Not friends: counted against the daily limit too.
    const db = as("adult")
    const batch = writeBatch(db)
    batch.set(doc(db, "dailyCounts/adult_stranger-messages"), {
      windowStart: serverTimestamp(),
      count: 1,
    })
    batch.set(doc(db, "users/teen/inbox/m"), message("adult"))
    await assertSucceeds(batch.commit())
  })

  it("never shows Mature content to teens, even by link", async () => {
    await seed("items/m", {
      owner: "adult",
      name: "x",
      visibility: "link",
      rating: "mature",
    })
    await assertFails(getDoc(doc(as("teen"), "items/m")))
    await assertSucceeds(getDoc(doc(as("other"), "items/m")))
  })

  it("keeps the age band once set", async () => {
    await assertFails(
      updateDoc(doc(as("teen"), "users/teen"), { ageBand: "18+" })
    )
  })
})
