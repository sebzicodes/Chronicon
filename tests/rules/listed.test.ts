// Security-rules tests for the "listed" gate, on the Firestore emulator
// (a throwaway demo- project, never the real database). Run with:
//   npm run test:rules
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { after, before, beforeEach, describe, it } from "node:test"

import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing"
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore"

let env: RulesTestEnvironment

/** A finished account: verified email + two-factor (firestore.rules signedIn). */
function as(uid: string) {
  return env
    .authenticatedContext(uid, {
      email: `${uid}@example.com`,
      email_verified: true,
      firebase: { sign_in_provider: "password", sign_in_second_factor: "totp" },
    } as never)
    .firestore()
}

const item = {
  owner: "alice",
  name: "Lantern",
  description: "Bright.",
  durability: 10,
  strength: 1,
  effects: "",
  lore: "",
  visibility: "public",
}

before(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-chronicon",
    firestore: { rules: readFileSync("firestore.rules", "utf8") },
  })
})
after(() => env?.cleanup())
beforeEach(() => env.clearFirestore())

/** Writes as the server would (rules bypassed). */
async function seed(path: string, data: Record<string, unknown>) {
  await env.withSecurityRulesDisabled((ctx) =>
    setDoc(doc(ctx.firestore(), path), data)
  )
}

describe("listed gate (firestore.rules)", () => {
  it("lets owners create unlisted items", async () => {
    await assertSucceeds(setDoc(doc(as("alice"), "items/a"), item))
  })

  it("never lets a client set listed: true", async () => {
    await assertFails(
      setDoc(doc(as("alice"), "items/a"), { ...item, listed: true })
    )
    await seed("items/a", { ...item, listed: false })
    await assertFails(updateDoc(doc(as("alice"), "items/a"), { listed: true }))
  })

  it("never lets a client write moderation", async () => {
    await assertFails(
      setDoc(doc(as("alice"), "items/a"), {
        ...item,
        moderation: { status: "approved" },
      })
    )
    // E.g. un-flagging your own content.
    await seed("items/a", {
      ...item,
      listed: false,
      moderation: { status: "flagged" },
    })
    await assertFails(
      updateDoc(doc(as("alice"), "items/a"), {
        "moderation.status": "approved",
        listed: false,
      })
    )
  })

  it("forces an edit to listed content to unlist it", async () => {
    await seed("items/a", {
      ...item,
      listed: true,
      moderation: { status: "approved" },
    })
    const ref = doc(as("alice"), "items/a")
    await assertFails(updateDoc(ref, { name: "Dildo" }))
    await assertSucceeds(updateDoc(ref, { name: "Dildo", listed: false }))
  })

  it("keeps it listed when only the visibility changes", async () => {
    await seed("items/a", {
      ...item,
      listed: true,
      moderation: { status: "approved" },
    })
    await assertSucceeds(
      updateDoc(doc(as("alice"), "items/a"), { visibility: "private" })
    )
  })

  it("only shows Public content to others once it's listed", async () => {
    await seed("items/listed", { ...item, listed: true })
    await seed("items/unlisted", { ...item, listed: false })
    await seed("items/link", { ...item, visibility: "link" })
    const bob = as("bob")
    await assertSucceeds(getDoc(doc(bob, "items/listed")))
    await assertFails(getDoc(doc(bob, "items/unlisted")))
    await assertSucceeds(getDoc(doc(bob, "items/link")))
    await assertSucceeds(
      getDocs(
        query(
          collection(bob, "items"),
          where("visibility", "==", "public"),
          where("listed", "==", true)
        )
      )
    )
    await assertFails(
      getDocs(
        query(collection(bob, "items"), where("visibility", "==", "public"))
      )
    )
  })

  it("refuses Mature content as Public", async () => {
    await assertFails(
      setDoc(doc(as("alice"), "items/a"), { ...item, rating: "mature" })
    )
    await assertSucceeds(
      setDoc(doc(as("alice"), "items/a"), {
        ...item,
        rating: "mature",
        visibility: "link",
      })
    )
  })

  it("applies the gate to collectives too", async () => {
    await seed("collectives/c", {
      name: "Guild",
      description: "",
      owner: "alice",
      members: ["alice"],
      memberNames: {},
      privacy: "public",
      listed: true,
    })
    const ref = doc(as("alice"), "collectives/c")
    await assertFails(updateDoc(ref, { name: "Other" }))
    await assertSucceeds(updateDoc(ref, { name: "Other", listed: false }))
    assert.ok(true)
  })
})
