"use client"

import {
  ChipPicker,
  Field,
  OptionList,
  selectClass,
  textareaClass,
} from "@/components/form-fields"
import {
  BASIC_MOVES,
  PLAYBOOK_MOVE_PICKS,
  PLAYBOOKS,
  STAT_ARRAY,
  STATS,
  formatStat,
  playbookById,
  type CreativeCharacterSheet,
  type StatId,
} from "@/lib/narrative"
import { Button } from "@/components/ui/button"

import { BackstoryField } from "@/components/backstory-field"

import type { Builder } from "./types"

type Draft = Omit<CreativeCharacterSheet, "stats"> & {
  stats: Record<StatId, number | null>
}

const EMPTY_STATS: Draft["stats"] = {
  might: null,
  finesse: null,
  wits: null,
  heart: null,
  spirit: null,
}

export const creativeCharacterBuilder: Builder<Draft> = {
  initial: () => ({
    playbook: "",
    stats: EMPTY_STATS,
    moves: [],
    look: "",
    drive: "",
    bonds: "",
    backstory: "",
  }),

  steps: (_kind, names) => [
    {
      id: "playbook",
      title: "Playbook",
      hint: "Your character's archetype. It suggests your stats and gives you special moves.",
      validate: (d) => (d.playbook ? null : "Pick a playbook."),
      render: (d, set) => (
        <OptionList
          options={PLAYBOOKS.map((p) => ({
            id: p.id,
            label: names.playbook(p.id).label,
            description: names.playbook(p.id).blurb,
          }))}
          selected={d.playbook || null}
          onSelect={(id) =>
            id !== d.playbook &&
            set({ playbook: id, stats: playbookById(id)!.suggested, moves: [] })
          }
        />
      ),
    },
    {
      id: "stats",
      title: "Stats",
      hint: `Every roll is 2d6 + a stat. Assign ${STAT_ARRAY.map(formatStat).join(", ")}, one per stat. Your playbook's suggestion is filled in.`,
      validate: (d) =>
        STATS.some(({ id }) => d.stats[id] === null)
          ? "Give every stat a value."
          : null,
      render: (d, set) => {
        // Which array values are still free for a given stat.
        const freeValues = (stat: StatId) => {
          const remaining = [...STAT_ARRAY]
          for (const { id } of STATS) {
            if (id === stat || d.stats[id] === null) continue
            const i = remaining.indexOf(d.stats[id]!)
            if (i !== -1) remaining.splice(i, 1)
          }
          return remaining
        }
        const suggested = playbookById(d.playbook)?.suggested
        return (
          <div className="flex flex-col gap-4">
            <ul className="flex flex-col divide-y divide-border rounded-lg border border-border">
              {STATS.map(({ id, description }) => ({
                id,
                label: names.stat(id),
                description,
              })).map(({ id, label, description }) => (
                <li key={id} className="flex items-center gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{label}</p>
                    <p className="text-xs text-muted-foreground">
                      {description}
                    </p>
                  </div>
                  <select
                    aria-label={label}
                    value={d.stats[id] ?? ""}
                    onChange={(e) =>
                      set({
                        stats: {
                          ...d.stats,
                          [id]:
                            e.target.value === ""
                              ? null
                              : Number(e.target.value),
                        },
                      })
                    }
                    className={`${selectClass} w-20`}
                  >
                    <option value="">–</option>
                    {Array.from(new Set(freeValues(id))).map((v) => (
                      <option key={v} value={v}>
                        {formatStat(v)}
                      </option>
                    ))}
                  </select>
                </li>
              ))}
            </ul>
            <div className="flex gap-2">
              {suggested ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => set({ stats: suggested })}
                >
                  Use suggested
                </Button>
              ) : null}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => set({ stats: EMPTY_STATS })}
              >
                Clear
              </Button>
            </div>
          </div>
        )
      },
    },
    {
      id: "moves",
      title: "Moves",
      hint: `Everyone has the basic moves. Pick ${PLAYBOOK_MOVE_PICKS} from your playbook.`,
      validate: (d) =>
        d.moves.length === PLAYBOOK_MOVE_PICKS
          ? null
          : `Pick ${PLAYBOOK_MOVE_PICKS} playbook moves.`,
      render: (d, set) => {
        const playbook = playbookById(d.playbook)
        if (!playbook) return null
        return (
          <div className="flex flex-col gap-6">
            <Field
              label={`${names.playbook(playbook.id).label}: ${d.moves.length} of ${PLAYBOOK_MOVE_PICKS}`}
            >
              <ChipPicker
                options={playbook.moves.map((m) => ({
                  id: m.id,
                  label: m.name,
                }))}
                selected={d.moves}
                max={PLAYBOOK_MOVE_PICKS}
                onChange={(moves) => set({ moves })}
              />
            </Field>
            <ul className="flex flex-col gap-3">
              {playbook.moves.map((m) => (
                <li
                  key={m.id}
                  className={
                    d.moves.includes(m.id)
                      ? "text-sm"
                      : "text-sm text-muted-foreground"
                  }
                >
                  <span className="font-medium text-foreground">{m.name}.</span>{" "}
                  {names.moveText(m.text)}
                </li>
              ))}
            </ul>
            <details className="rounded-lg border border-border p-4 text-sm">
              <summary className="cursor-pointer font-medium">
                Basic moves (everyone has these)
              </summary>
              <ul className="mt-3 flex flex-col gap-3">
                {BASIC_MOVES.map((m) => (
                  <li key={m.name}>
                    <span className="font-medium">
                      {m.name} ({names.moveText(`+${m.stat}`)}).
                    </span>{" "}
                    <span className="text-muted-foreground">
                      {names.moveText(m.text)}
                    </span>
                  </li>
                ))}
              </ul>
            </details>
          </div>
        )
      },
    },
    {
      id: "story",
      title: "Look, drive, bonds and backstory",
      hint: "Who is your character? All optional, but they give the DM something to work with.",
      render: (d, set, context) => (
        <div className="flex flex-col gap-4">
          <Field
            label="Look"
            htmlFor="look"
            hint="Clothes, face, body, manner."
          >
            <textarea
              id="look"
              value={d.look}
              onChange={(e) => set({ look: e.target.value })}
              className={textareaClass}
            />
          </Field>
          <Field
            label="Drive"
            htmlFor="drive"
            hint="What pushes your character forward? Acting on it earns experience."
          >
            <textarea
              id="drive"
              value={d.drive}
              onChange={(e) => set({ drive: e.target.value })}
              className={textareaClass}
            />
          </Field>
          <Field
            label="Bonds"
            htmlFor="bonds"
            hint="Who do you trust, owe, or resent? One per line. Fill these in with your party."
          >
            <textarea
              id="bonds"
              value={d.bonds}
              onChange={(e) => set({ bonds: e.target.value })}
              className={textareaClass}
            />
          </Field>
          <BackstoryField
            id="backstory"
            value={d.backstory ?? ""}
            onChange={(backstory) => set({ backstory })}
            context={context}
          />
        </div>
      ),
    },
  ],

  toSheet: (d) => ({
    playbook: d.playbook,
    stats: Object.fromEntries(
      STATS.map(({ id }) => [id, d.stats[id] ?? 0])
    ) as CreativeCharacterSheet["stats"],
    moves: d.moves,
    look: d.look.trim(),
    drive: d.drive.trim(),
    bonds: d.bonds.trim(),
    backstory: (d.backstory ?? "").trim(),
  }),
}
