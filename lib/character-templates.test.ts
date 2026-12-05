// Every premade character is a legal build (run: npm test).
import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { characterTemplates } from "./character-templates.ts"
import { PLAYBOOK_MOVE_PICKS, STAT_ARRAY, playbookById } from "./narrative.ts"
import {
  BACKGROUNDS,
  CLASSES,
  SPECIES,
  type StrictCharacterSheet,
} from "./srd5.ts"
import type { CreativeCharacterSheet } from "./narrative.ts"

const WORLDS = [
  "medieval",
  "post-apocalyptic",
  "modern-day",
  "future-civ",
  "type-2-civ",
] as const
const STANDARD = [15, 14, 13, 12, 10, 8]

describe("character templates", () => {
  for (const world of WORLDS) {
    it(`strict builds are legal in ${world}`, () => {
      const list = characterTemplates("strict", world)
      assert.equal(list.length, 6)
      for (const t of list) {
        const s = t.sheet as StrictCharacterSheet
        assert.ok(t.name && s.backstory, t.id)
        assert.ok(
          SPECIES.some((x) => x.id === s.species),
          s.species
        )
        const cls = CLASSES.find((c) => c.id === s.class)!
        const bg = BACKGROUNDS.find((b) => b.id === s.background)!
        assert.ok(cls && bg, t.id)
        assert.deepEqual(
          Object.values(s.baseScores).sort((a, b) => b - a),
          STANDARD,
          t.id
        )
        assert.ok(
          bg.abilities.includes(s.plus2 as never) &&
            bg.abilities.includes(s.plus1 as never),
          t.id
        )
        assert.notEqual(s.plus2, s.plus1)
        assert.equal(s.classSkills.length, cls.skillChoices, t.id)
        for (const skill of s.classSkills) {
          assert.ok(cls.skills.includes(skill), `${t.id} ${skill}`)
          assert.ok(
            !bg.skills.includes(skill),
            `${t.id} ${skill} doubles the background`
          )
        }
        assert.ok(s.maxHp > 0 && s.armorClass >= 10)
      }
    })
    it(`creative builds are legal in ${world}`, () => {
      for (const t of characterTemplates("creative", world)) {
        const s = t.sheet as CreativeCharacterSheet
        const playbook = playbookById(s.playbook)!
        assert.ok(playbook, s.playbook)
        assert.deepEqual(
          Object.values(s.stats).sort((a, b) => b - a),
          [...STAT_ARRAY].sort((a, b) => b - a)
        )
        assert.equal(s.moves.length, PLAYBOOK_MOVE_PICKS)
        for (const m of s.moves)
          assert.ok(
            playbook.moves.some((x) => x.id === m),
            m
          )
        assert.ok(t.name && s.look)
      }
    })
  }
})
