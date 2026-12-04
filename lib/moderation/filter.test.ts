// Run with: npm test (Node's built-in test runner).
import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { alwaysCleanError, checkText, verdictOf } from "./filter.ts"

const MUST_CATCH = [
  "d1ldo",
  "d i l d o",
  "d.i.l.d.o",
  "dïldo",
  "DILDOOO",
  "p3n1s",
  "cock",
  "Cock of Power",
  "giant cock",
  "cocks",
  "c0ck",
  "c o c k",
  "C.O.C.K",
  "cock-shaped",
  "cocksucker",
  "vibrator",
  "porn",
  "vagina",
]

const MUST_PASS = [
  "Cockatrice",
  "Cockatrice Feather",
  "cockpit",
  "peacock",
  "Hancock",
  "cocktail",
  "cockroach",
  "Assassin's Guild",
  "Scunthorpe",
  "shiitake stew",
  "Titan's Hammer",
  "The therapist of Sussex",
  "An analysis of the old map",
  "A farmer's hoe",
  "Grapes from the scraper's vineyard",
  "Wenna Barlow, innkeeper of the Gilded Goose",
  "A long sword with a leather grip",
]

describe("content filter", () => {
  for (const text of MUST_CATCH) {
    it(`blocks "${text}" from Public`, () => {
      assert.equal(verdictOf(checkText(text)), "restricted", text)
    })
  }

  for (const text of MUST_PASS) {
    it(`allows "${text}"`, () => {
      assert.equal(verdictOf(checkText(text)), "clean", text)
    })
  }

  it("tags watch words without blocking", () => {
    const result = checkText("Dick the Bard")
    assert.equal(verdictOf(result), "watch")
    assert.ok(result.watch.includes("dick"))
    for (const text of ["a member of the guild", "wood elf", "balls of fire"])
      assert.equal(verdictOf(checkText(text)), "watch", text)
  })

  it("flags slurs above everything else", () => {
    assert.equal(verdictOf(checkText("you n1gg3r")), "flagged")
    assert.equal(verdictOf(checkText("dildo kike")), "flagged")
  })

  it("refuses always-clean fields with explicit words or slurs", () => {
    assert.ok(alwaysCleanError("c0ck_master"))
    assert.ok(alwaysCleanError("xx_dildo_xx"))
    assert.equal(alwaysCleanError("cockatrice_hunter"), null)
    assert.equal(alwaysCleanError("Dick the Bard"), null)
  })
})

describe("extractText", async () => {
  const { extractText } = await import("./extract.ts")

  it("finds text in nested fields and map labels, skipping ids", () => {
    const text = extractText("maps", {
      owner: "uid123",
      name: "Harbor",
      visibility: "public",
      markers: [{ name: "The Dildo Tavern", x: 1, y: 2, kind: "site" }],
    })
    assert.match(text, /Harbor/)
    assert.match(text, /Dildo Tavern/)
    assert.doesNotMatch(text, /uid123|public|site/)
    assert.equal(verdictOf(checkText(text)), "restricted")
  })

  it("covers sheets and world details", () => {
    const text = extractText("characters", {
      name: "Kira",
      sheet: { backstory: "Raised by a cockatrice." },
      details: { homeland: "Sussex" },
    })
    assert.equal(verdictOf(checkText(text)), "clean")
    assert.match(text, /cockatrice/)
  })
})
