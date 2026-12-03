"use client"

import {
  Field,
  inputClass,
  NumberInput,
  selectClass,
  textareaClass,
} from "@/components/form-fields"
import {
  ABILITIES,
  ABILITY_MAX,
  ABILITY_MIN,
  ALIGNMENTS,
  CHALLENGE_RATINGS,
  CREATURE_TYPES,
  DEFAULT_SCORES,
  SIZES,
  challengeById,
  formatModifier,
  modifier,
  type StrictStatBlock,
} from "@/lib/srd5"

import type { Builder } from "./types"

/** Strict-mode stat block, shared by NPCs and creatures. */
export const strictStatBlockBuilder: Builder<StrictStatBlock> = {
  initial: (kind) => ({
    size: "Medium",
    creatureType: kind === "npc" ? "Humanoid" : "Beast",
    alignment: kind === "npc" ? "Neutral" : "Unaligned",
    armorClass: kind === "npc" ? 12 : 11,
    hitPoints: kind === "npc" ? 9 : 10,
    speed: "30 ft.",
    abilities: DEFAULT_SCORES,
    challenge: kind === "npc" ? "1/8" : "1/4",
    traits: "",
    actions: "",
    description: "",
  }),

  steps: (kind, names) => [
    {
      id: "basics",
      title: "Basics",
      hint:
        kind === "npc"
          ? "Size, type and alignment. Most NPCs are Medium humanoids."
          : "Size, creature type and alignment. Animals are usually Unaligned.",
      render: (d, set) => (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Size" htmlFor="size">
              <select
                id="size"
                value={d.size}
                onChange={(e) => set({ size: e.target.value })}
                className={selectClass}
              >
                {SIZES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </Field>
            <Field label="Type" htmlFor="creature-type">
              <select
                id="creature-type"
                value={d.creatureType}
                onChange={(e) => set({ creatureType: e.target.value })}
                className={selectClass}
              >
                {CREATURE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {names.creatureType(t)}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Alignment" htmlFor="alignment">
            <select
              id="alignment"
              value={d.alignment}
              onChange={(e) => set({ alignment: e.target.value })}
              className={selectClass}
            >
              {ALIGNMENTS.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </Field>
        </div>
      ),
    },
    {
      id: "combat",
      title: "Defenses and challenge",
      hint: "Challenge rating sets the proficiency bonus and how much XP it's worth.",
      validate: (d) =>
        d.speed.trim() ? null : "Give it a speed (e.g. 30 ft.).",
      render: (d, set) => {
        const cr = challengeById(d.challenge)
        return (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Armor class" htmlFor="ac">
                <NumberInput
                  id="ac"
                  value={d.armorClass}
                  min={1}
                  max={30}
                  onChange={(armorClass) => set({ armorClass })}
                />
              </Field>
              <Field label="Hit points" htmlFor="hp">
                <NumberInput
                  id="hp"
                  value={d.hitPoints}
                  min={1}
                  max={999}
                  onChange={(hitPoints) => set({ hitPoints })}
                />
              </Field>
            </div>
            <Field
              label="Speed"
              htmlFor="speed"
              hint="e.g. 30 ft., fly 60 ft., swim 30 ft."
            >
              <input
                id="speed"
                maxLength={100}
                value={d.speed}
                onChange={(e) => set({ speed: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field
              label="Challenge rating"
              htmlFor="cr"
              hint={
                cr
                  ? `Proficiency bonus +${cr.pb} · ${cr.xp.toLocaleString()} XP`
                  : undefined
              }
            >
              <select
                id="cr"
                value={d.challenge}
                onChange={(e) => set({ challenge: e.target.value })}
                className={selectClass}
              >
                {CHALLENGE_RATINGS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.id}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        )
      },
    },
    {
      id: "abilities",
      title: "Ability scores",
      hint: "10 is average for a person. Monsters can go from 1 up to 30.",
      render: (d, set) => (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {ABILITIES.map(({ id, label }) => (
            <Field
              key={id}
              label={label}
              htmlFor={`ability-${id}`}
              hint={`Modifier ${formatModifier(modifier(d.abilities[id]))}`}
            >
              <NumberInput
                id={`ability-${id}`}
                value={d.abilities[id]}
                min={ABILITY_MIN}
                max={ABILITY_MAX}
                onChange={(value) =>
                  set({ abilities: { ...d.abilities, [id]: value } })
                }
              />
            </Field>
          ))}
        </div>
      ),
    },
    {
      id: "actions",
      title: "Traits and actions",
      hint: 'What it can do. One per line, e.g. "Bite. Melee attack: +4 to hit, reach 5 ft. Hit: 6 (1d8 + 2) piercing damage."',
      render: (d, set) => (
        <div className="flex flex-col gap-4">
          <Field
            label="Traits"
            htmlFor="traits"
            hint="Passive abilities. Optional."
          >
            <textarea
              id="traits"
              value={d.traits}
              onChange={(e) => set({ traits: e.target.value })}
              className={textareaClass}
            />
          </Field>
          <Field
            label="Actions"
            htmlFor="actions"
            hint="Attacks and other actions. Optional."
          >
            <textarea
              id="actions"
              value={d.actions}
              onChange={(e) => set({ actions: e.target.value })}
              className={textareaClass}
            />
          </Field>
        </div>
      ),
    },
    {
      id: "description",
      title: kind === "npc" ? "Who are they?" : "Description",
      hint:
        kind === "npc"
          ? "Personality, appearance, what they want. Optional."
          : "What it looks like, where it lives, how it behaves. Optional.",
      render: (d, set) => (
        <textarea
          aria-label="Description"
          value={d.description}
          onChange={(e) => set({ description: e.target.value })}
          className={`${textareaClass} min-h-64`}
        />
      ),
    },
  ],

  toSheet: (d) => ({
    ...d,
    speed: d.speed.trim(),
    traits: d.traits.trim(),
    actions: d.actions.trim(),
    description: d.description.trim(),
  }),
}
