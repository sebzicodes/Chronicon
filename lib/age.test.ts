import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { ageBandFor, ageOn } from "./age.ts"

describe("ages", () => {
  const today = new Date(2026, 11, 4) // 4 Dec 2026
  it("counts birthdays", () => {
    assert.equal(ageOn("2013-12-04", today), 13)
    assert.equal(ageOn("2013-12-05", today), 12)
    assert.equal(ageOn("2008-12-04", today), 18)
  })
  it("bands", () => {
    assert.equal(ageBandFor(12), null)
    assert.equal(ageBandFor(13), "13-17")
    assert.equal(ageBandFor(17), "13-17")
    assert.equal(ageBandFor(18), "18+")
  })
  it("refuses impossible dates", () => {
    assert.equal(ageOn("2020-02-31", today), null)
    assert.equal(ageOn("2030-01-01", today), null)
    assert.equal(ageOn("nope", today), null)
  })
})
