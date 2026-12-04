// Rules tests for always-clean fields: server-only username claims, the
// server-written directory, and the checkedNames stamp on invites / party.
//   npm run test:rules
import { readFileSync } from "node:fs"
import { after, before, beforeEach, describe, it } from "node:test"

import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing"
import { doc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore"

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

const dungeon = {
  name: "The Sunken Abbey",
  master: "alice",
  players: [],
  type: "medieval",
  system: "strict",
}
const invite = {
  type: "dungeon-invite",
  fromUid: "alice",
  fromName: "@alice",
  text: "Join!",
  dungeonId: "d",
  dungeonName: "The Sunken Abbey",
  read: false,
}

describe("always-clean fields (firestore.rules)", () => {
  it("doesn't let clients claim usernames", async () => {
    await assertFails(
      setDoc(doc(as("alice"), "usernames/alice"), { uid: "alice" })
    )
  })

  it("doesn't let clients write the directory", async () => {
    await assertFails(
      setDoc(doc(as("alice"), "directory/alice"), {
        displayName: "@alice",
        nameLower: "@alice",
        bio: "",
        tags: [],
      })
    )
  })

  it("needs the dungeon's name stamped for invites", async () => {
    await seed("dungeons/d", dungeon)
    await assertFails(setDoc(doc(as("alice"), "users/bob/inbox/m"), invite))
    await seed("dungeons/d", {
      ...dungeon,
      checkedNames: { name: dungeon.name },
    })
    await assertSucceeds(setDoc(doc(as("alice"), "users/bob/inbox/m"), invite))
    // A stale stamp (renamed since) or a fake name doesn't count.
    await assertFails(
      setDoc(doc(as("alice"), "users/bob/inbox/m2"), {
        ...invite,
        dungeonName: "Something else",
      })
    )
  })

  it("doesn't let clients write the stamp", async () => {
    await seed("dungeons/d", dungeon)
    await assertFails(
      updateDoc(doc(as("alice"), "dungeons/d"), {
        checkedNames: { name: dungeon.name },
      })
    )
  })

  it("needs the character's name stamped to join a party", async () => {
    await seed("dungeons/d", { ...dungeon, players: ["bob"] })
    const character = {
      owner: "bob",
      system: "strict",
      name: "Kira",
      sheet: {},
      visibility: "private",
    }
    const party = {
      characterId: "c",
      name: "Kira",
      system: "strict",
      sheet: {},
      playerName: "@bob",
      updatedAt: serverTimestamp(),
    }
    await seed("characters/c", character)
    await assertFails(setDoc(doc(as("bob"), "dungeons/d/party/bob"), party))
    await seed("characters/c", { ...character, checkedNames: { name: "Kira" } })
    await assertSucceeds(setDoc(doc(as("bob"), "dungeons/d/party/bob"), party))
  })
})
