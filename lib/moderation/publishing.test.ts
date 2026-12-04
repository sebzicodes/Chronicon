// The publish decision end to end, from a document to listed or not.
import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { fingerprintText } from "./extract.ts"
import { decide } from "./publishing.ts"

function decideDoc(doc: Record<string, unknown>, wantsPublic = true) {
  return decide({
    text: fingerprintText("items", doc),
    rating: doc.rating === "mature" ? "mature" : "general",
    wantsPublic,
  })
}

describe("publish decision", () => {
  it('refuses an item named "dildo" as Public (Private and Link stay free)', () => {
    const d = decideDoc({ name: "dildo", description: "A toy." })
    assert.equal(d.status, "restricted")
    assert.equal(d.listed, false)
    assert.match(d.message ?? "", /Private or share it by Link/)
  })

  it("lists clean Public content", () => {
    const d = decideDoc({ name: "Cockatrice Feather", description: "Rare." })
    assert.equal(d.status, "approved")
    assert.equal(d.listed, true)
  })

  it("approves but doesn't list content that isn't Public", () => {
    const d = decideDoc({ name: "Lantern", description: "Bright." }, false)
    assert.equal(d.status, "approved")
    assert.equal(d.listed, false)
  })

  it("lists watch-word content with a watch tag", () => {
    const d = decideDoc({ name: "Dick the Bard", description: "Sings." })
    assert.equal(d.listed, true)
    assert.deepEqual(d.watch, ["dick"])
  })

  it("never lists Mature content publicly", () => {
    const d = decideDoc({ name: "Lantern", description: "x", rating: "mature" })
    assert.equal(d.listed, false)
    assert.deepEqual(d.reasons, ["mature"])
  })

  it("flags slurs", () => {
    assert.equal(decideDoc({ name: "kike" }).status, "flagged")
  })

  it("keeps held (reported) content unlisted", () => {
    const d = decide({
      text: "Lantern",
      rating: "general",
      wantsPublic: true,
      hold: true,
    })
    assert.equal(d.listed, false)
    assert.equal(d.status, "flagged")
  })

  it("fingerprints the same whatever the key order", () => {
    assert.equal(
      fingerprintText("items", { b: "two", a: "one", rating: "general" }),
      fingerprintText("items", { a: "one", b: "two" })
    )
  })
})
