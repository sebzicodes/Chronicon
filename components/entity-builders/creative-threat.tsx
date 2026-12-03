"use client"

import {
  ChipPicker,
  Field,
  inputClass,
  NumberInput,
  textareaClass,
} from "@/components/form-fields"
import {
  ARMOR_MAX,
  DAMAGE_MAX,
  HARM_CAPACITY_MAX,
  THREAT_TAGS,
  type CreativeThreatSheet,
} from "@/lib/narrative"

import type { Builder } from "./types"

/** Creative-mode NPCs and creatures: light "threat" sheets the DM runs. */
export const creativeThreatBuilder: Builder<CreativeThreatSheet> = {
  initial: (kind) => ({
    role: "",
    drive: "",
    harm: kind === "npc" ? 3 : 4,
    armor: 0,
    damage: kind === "npc" ? 1 : 2,
    tags: [],
    moves: "",
    description: "",
  }),

  steps: (kind) => [
    {
      id: "drive",
      title: kind === "npc" ? "Role and want" : "Instinct",
      hint:
        kind === "npc"
          ? "Who they are in the world, and what they want more than anything. That's how the DM plays them."
          : "What it does when nothing stops it: hunt, hoard, guard, spread, devour…",
      validate: (d) =>
        d.drive.trim()
          ? null
          : kind === "npc"
            ? "Say what they want."
            : "Give it an instinct.",
      render: (d, set) => (
        <div className="flex flex-col gap-4">
          {kind === "npc" ? (
            <Field
              label="Role"
              htmlFor="role"
              hint="e.g. Innkeeper, smuggler, rival knight. Optional."
            >
              <input
                id="role"
                maxLength={100}
                value={d.role}
                onChange={(e) => set({ role: e.target.value })}
                className={inputClass}
              />
            </Field>
          ) : null}
          <Field label={kind === "npc" ? "Wants" : "Instinct"} htmlFor="drive">
            <input
              id="drive"
              maxLength={200}
              value={d.drive}
              onChange={(e) => set({ drive: e.target.value })}
              className={inputClass}
            />
          </Field>
        </div>
      ),
    },
    {
      id: "harm",
      title: "Harm",
      hint: "How tough it is and how hard it hits. Characters deal 1–3 harm a blow, so a threat with 3 harm drops in one or two hits.",
      render: (d, set) => (
        <div className="grid grid-cols-3 gap-3">
          <Field label="Takes" htmlFor="harm" hint={`1–${HARM_CAPACITY_MAX}`}>
            <NumberInput
              id="harm"
              value={d.harm}
              min={1}
              max={HARM_CAPACITY_MAX}
              onChange={(harm) => set({ harm })}
            />
          </Field>
          <Field label="Armor" htmlFor="armor" hint={`0–${ARMOR_MAX}`}>
            <NumberInput
              id="armor"
              value={d.armor}
              min={0}
              max={ARMOR_MAX}
              onChange={(armor) => set({ armor })}
            />
          </Field>
          <Field label="Deals" htmlFor="damage" hint={`0–${DAMAGE_MAX}`}>
            <NumberInput
              id="damage"
              value={d.damage}
              min={0}
              max={DAMAGE_MAX}
              onChange={(damage) => set({ damage })}
            />
          </Field>
        </div>
      ),
    },
    {
      id: "tags",
      title: "Tags",
      hint: "Quick reminders of how it behaves. Pick any that fit.",
      render: (d, set) => (
        <ChipPicker
          options={THREAT_TAGS.map((t) => ({ id: t, label: t }))}
          selected={d.tags}
          onChange={(tags) => set({ tags })}
        />
      ),
    },
    {
      id: "moves",
      title: "Moves",
      hint: 'What the DM can have it do when a player misses or gives it an opening. One per line, e.g. "Drag someone into the dark". Optional.',
      render: (d, set) => (
        <textarea
          aria-label="Moves"
          value={d.moves}
          onChange={(e) => set({ moves: e.target.value })}
          className={`${textareaClass} min-h-48`}
        />
      ),
    },
    {
      id: "description",
      title: "Description",
      hint:
        kind === "npc"
          ? "Look, manner, secrets. Optional."
          : "What it looks like and where it's found. Optional.",
      render: (d, set) => (
        <textarea
          aria-label="Description"
          value={d.description}
          onChange={(e) => set({ description: e.target.value })}
          className={`${textareaClass} min-h-48`}
        />
      ),
    },
  ],

  toSheet: (d, kind) => ({
    role: kind === "npc" ? d.role.trim() : "",
    drive: d.drive.trim(),
    harm: d.harm,
    armor: d.armor,
    damage: d.damage,
    tags: d.tags,
    moves: d.moves.trim(),
    description: d.description.trim(),
  }),
}
