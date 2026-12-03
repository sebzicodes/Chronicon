"use client"

import {
  ChipPicker,
  Field,
  NumberInput,
  OptionList,
  selectClass,
  textareaClass,
} from "@/components/form-fields"
import {
  ABILITIES,
  ALIGNMENTS,
  BACKGROUNDS,
  CLASSES,
  POINT_BUY_BUDGET,
  POINT_BUY_MAX,
  POINT_BUY_MIN,
  SPECIES,
  STANDARD_ARRAY,
  abilityLabel,
  backgroundBonuses,
  backgroundById,
  classById,
  finalScores,
  formatModifier,
  maxHitPoints,
  modifier,
  pointBuyCost,
  speciesById,
  type Abilities,
  type AbilityId,
  type ScoreMethod,
  type StrictCharacterSheet,
} from "@/lib/srd5"
import { cn } from "@/lib/utils"

import type { Builder } from "./types"

type Draft = Omit<
  StrictCharacterSheet,
  "abilities" | "maxHp" | "armorClass"
> & {
  /** null = default (10 + DEX modifier). */
  armorClass: number | null
}

const UNASSIGNED: Abilities = { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 }

function scoresFor(method: ScoreMethod): Abilities {
  const value = method === "standard" ? 0 : method === "point-buy" ? 8 : 10
  return {
    str: value,
    dex: value,
    con: value,
    int: value,
    wis: value,
    cha: value,
  }
}

function finalOf(draft: Draft) {
  return finalScores(draft.baseScores, backgroundBonuses(draft))
}

function validateScores(draft: Draft) {
  const scores = ABILITIES.map(({ id }) => draft.baseScores[id])
  if (draft.scoreMethod === "standard" && scores.some((s) => s === 0))
    return "Assign a value from the standard array to every ability."
  if (
    draft.scoreMethod === "point-buy" &&
    pointBuyCost(draft.baseScores) > POINT_BUY_BUDGET
  )
    return `That's over the ${POINT_BUY_BUDGET}-point budget.`
  if (draft.scoreMethod === "manual" && scores.some((s) => s < 3 || s > 18))
    return "Rolled scores are between 3 and 18."
  return null
}

/** "Dwarf · Medium · 30 ft." when the world renames an SRD option. */
function srdMeta(label: string, srdLabel: string, rest: string) {
  const parts = label === srdLabel ? [rest] : [`SRD: ${srdLabel}`, rest]
  return parts.filter(Boolean).join(" · ") || undefined
}

export const strictCharacterBuilder: Builder<Draft> = {
  initial: () => ({
    species: "",
    class: "",
    background: "",
    level: 1,
    scoreMethod: "standard",
    baseScores: UNASSIGNED,
    bonusMode: "2-1",
    plus2: "",
    plus1: "",
    classSkills: [],
    armorClass: null,
    alignment: "Neutral",
    backstory: "",
  }),

  steps: (_kind, names) => [
    {
      id: "species",
      title: names.terms.species,
      hint: "Your character's people. It sets your size, speed and a few innate traits.",
      validate: (d) =>
        d.species ? null : `Pick a ${names.terms.species.toLowerCase()}.`,
      render: (d, set) => (
        <OptionList
          options={SPECIES.map((s) => {
            const named = names.species(s.id)
            return {
              id: s.id,
              label: named.label,
              meta: srdMeta(named.label, s.label, `${s.size} · ${s.speed} ft.`),
              description: [named.blurb, s.traits].filter(Boolean).join(" "),
            }
          })}
          selected={d.species || null}
          onSelect={(species) => set({ species })}
        />
      ),
    },
    {
      id: "class",
      title: names.terms.class,
      hint: "What your character does best. It sets your hit die, saving throws and skill options.",
      validate: (d) =>
        d.class ? null : `Pick a ${names.terms.class.toLowerCase()}.`,
      render: (d, set) => (
        <OptionList
          options={CLASSES.map((c) => {
            const named = names.class(c.id)
            return {
              id: c.id,
              label: named.label,
              meta: srdMeta(
                named.label,
                c.label,
                `d${c.hitDie} · ${c.primary}`
              ),
              description: named.blurb,
            }
          })}
          selected={d.class || null}
          onSelect={(id) =>
            set({ class: id, classSkills: id === d.class ? d.classSkills : [] })
          }
        />
      ),
    },
    {
      id: "background",
      title: names.terms.background,
      hint: "Where your character comes from. It grants two skills and raises three abilities.",
      validate: (d) => {
        if (!d.background)
          return `Pick a ${names.terms.background.toLowerCase()}.`
        if (d.bonusMode === "2-1" && (!d.plus2 || !d.plus1))
          return "Choose which abilities get +2 and +1."
        if (d.bonusMode === "2-1" && d.plus2 === d.plus1)
          return "+2 and +1 must go to different abilities."
        return null
      },
      render: (d, set) => {
        const background = backgroundById(d.background)
        return (
          <div className="flex flex-col gap-6">
            <OptionList
              options={BACKGROUNDS.map((b) => {
                const named = names.background(b.id)
                return {
                  id: b.id,
                  label: named.label,
                  meta: srdMeta(named.label, b.label, ""),
                  description: `${named.blurb} Skills: ${b.skills
                    .map((s) => names.skill(s))
                    .join(", ")}. Abilities: ${b.abilities
                    .map(abilityLabel)
                    .join(", ")}.`,
                }
              })}
              selected={d.background || null}
              onSelect={(id) =>
                set({
                  background: id,
                  plus2: "",
                  plus1: "",
                  classSkills: d.classSkills.filter(
                    (s) => !backgroundById(id)?.skills.includes(s)
                  ),
                })
              }
            />
            {background ? (
              <div className="flex flex-col gap-3 rounded-lg border border-border p-4">
                <p className="text-sm font-medium">Ability score increase</p>
                <div className="flex gap-2">
                  {(["2-1", "1-1-1"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      aria-pressed={d.bonusMode === mode}
                      onClick={() => set({ bonusMode: mode })}
                      className={cn(
                        "rounded-full border px-3 py-1.5 text-sm",
                        d.bonusMode === mode
                          ? "border-primary bg-primary/10"
                          : "border-border hover:bg-muted"
                      )}
                    >
                      {mode === "2-1" ? "+2 and +1" : "+1 to all three"}
                    </button>
                  ))}
                </div>
                {d.bonusMode === "2-1" ? (
                  <div className="grid grid-cols-2 gap-3">
                    {(["plus2", "plus1"] as const).map((key) => (
                      <Field
                        key={key}
                        label={key === "plus2" ? "+2 to" : "+1 to"}
                        htmlFor={`bonus-${key}`}
                      >
                        <select
                          id={`bonus-${key}`}
                          value={d[key]}
                          onChange={(e) =>
                            set({ [key]: e.target.value as AbilityId })
                          }
                          className={selectClass}
                        >
                          <option value="">Choose…</option>
                          {background.abilities.map((a) => (
                            <option key={a} value={a}>
                              {abilityLabel(a)}
                            </option>
                          ))}
                        </select>
                      </Field>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        )
      },
    },
    {
      id: "abilities",
      title: "Ability scores",
      hint: "Use the standard array, spend points, or enter scores you rolled (4d6, drop the lowest). Your background bonus is added on top.",
      validate: validateScores,
      render: (d, set) => <AbilityScores draft={d} set={set} />,
    },
    {
      id: "skills",
      title: "Skills",
      hint: "Your background's skills are already yours. Pick the rest from your class list.",
      validate: (d) => {
        const count = classById(d.class)?.skillChoices ?? 0
        return d.classSkills.length === count
          ? null
          : `Pick ${count} class skill${count === 1 ? "" : "s"}.`
      },
      render: (d, set) => {
        const cls = classById(d.class)
        const background = backgroundById(d.background)
        if (!cls) return null
        const options = cls.skills
          .filter((s) => !background?.skills.includes(s))
          .map((s) => ({ id: s, label: names.skill(s) }))
        return (
          <div className="flex flex-col gap-6">
            {background ? (
              <Field
                label={`From your ${names.terms.background.toLowerCase()} (${names.background(background.id).label})`}
              >
                <ChipPicker
                  options={background.skills.map((s) => ({
                    id: s,
                    label: names.skill(s),
                  }))}
                  selected={[]}
                  locked={background.skills}
                  onChange={() => {}}
                />
              </Field>
            ) : null}
            <Field
              label={`${names.class(cls.id).label} skills: ${d.classSkills.length} of ${cls.skillChoices}`}
            >
              <ChipPicker
                options={options}
                selected={d.classSkills}
                max={cls.skillChoices}
                onChange={(next) =>
                  set({ classSkills: next as Draft["classSkills"] })
                }
              />
            </Field>
          </div>
        )
      },
    },
    {
      id: "details",
      title: "Details",
      hint: "Level, alignment, armor class and the story so far. You can change most of this later.",
      render: (d, set) => {
        const dexMod = modifier(finalOf(d).dex)
        return (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Level" htmlFor="level">
                <select
                  id="level"
                  value={d.level}
                  onChange={(e) => set({ level: Number(e.target.value) })}
                  className={selectClass}
                >
                  {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </Field>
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
            <Field
              label="Armor class"
              htmlFor="ac"
              hint={`Unarmored: 10 + DEX (${formatModifier(dexMod)}) = ${10 + dexMod}. Add your armor and shield if you have them.`}
            >
              <NumberInput
                id="ac"
                value={d.armorClass ?? 10 + dexMod}
                min={1}
                max={30}
                onChange={(armorClass) => set({ armorClass })}
              />
            </Field>
            <Field label="Backstory" htmlFor="backstory" hint="Optional.">
              <textarea
                id="backstory"
                value={d.backstory}
                onChange={(e) => set({ backstory: e.target.value })}
                className={textareaClass}
              />
            </Field>
          </div>
        )
      },
    },
  ],

  toSheet: (d) => {
    const abilities = finalOf(d)
    const hitDie = classById(d.class)?.hitDie ?? 8
    return {
      species: d.species,
      class: d.class,
      background: d.background,
      level: d.level,
      scoreMethod: d.scoreMethod,
      baseScores: d.baseScores,
      bonusMode: d.bonusMode,
      plus2: d.bonusMode === "2-1" ? d.plus2 : "",
      plus1: d.bonusMode === "2-1" ? d.plus1 : "",
      abilities,
      classSkills: d.classSkills,
      armorClass: d.armorClass ?? 10 + modifier(abilities.dex),
      maxHp: maxHitPoints(hitDie, d.level, abilities.con),
      alignment: d.alignment,
      backstory: d.backstory.trim(),
    }
  },
}

function AbilityScores({
  draft,
  set,
}: {
  draft: Draft
  set: (patch: Partial<Draft>) => void
}) {
  const bonuses = backgroundBonuses(draft)
  const scores = draft.baseScores
  const spent = pointBuyCost(scores)

  // Which standard-array values are still free for a given ability.
  function freeValues(ability: AbilityId) {
    const remaining = [...STANDARD_ARRAY]
    for (const { id } of ABILITIES) {
      if (id === ability) continue
      const i = remaining.indexOf(scores[id])
      if (i !== -1) remaining.splice(i, 1)
    }
    return remaining
  }

  function setScore(ability: AbilityId, value: number) {
    set({ baseScores: { ...scores, [ability]: value } })
  }

  const methods: { id: ScoreMethod; label: string }[] = [
    { id: "standard", label: "Standard array" },
    { id: "point-buy", label: "Point buy" },
    { id: "manual", label: "Rolled" },
  ]

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {methods.map((m) => (
          <button
            key={m.id}
            type="button"
            aria-pressed={draft.scoreMethod === m.id}
            onClick={() =>
              m.id !== draft.scoreMethod &&
              set({ scoreMethod: m.id, baseScores: scoresFor(m.id) })
            }
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm",
              draft.scoreMethod === m.id
                ? "border-primary bg-primary/10"
                : "border-border hover:bg-muted"
            )}
          >
            {m.label}
          </button>
        ))}
      </div>

      {draft.scoreMethod === "point-buy" ? (
        <p
          className={cn(
            "text-sm",
            spent > POINT_BUY_BUDGET
              ? "text-destructive"
              : "text-muted-foreground"
          )}
        >
          {POINT_BUY_BUDGET - spent} of {POINT_BUY_BUDGET} points left
        </p>
      ) : draft.scoreMethod === "standard" ? (
        <p className="text-sm text-muted-foreground">
          Assign {STANDARD_ARRAY.join(", ")}, one to each ability.
        </p>
      ) : null}

      <ul className="flex flex-col divide-y divide-border rounded-lg border border-border">
        {ABILITIES.map(({ id, label }) => {
          const bonus = bonuses[id] ?? 0
          const total = Math.min(20, scores[id] + bonus)
          return (
            <li key={id} className="flex items-center gap-3 px-4 py-3">
              <span className="flex-1 text-sm font-medium">{label}</span>
              <div className="w-24">
                {draft.scoreMethod === "standard" ? (
                  <select
                    aria-label={label}
                    value={scores[id]}
                    onChange={(e) => setScore(id, Number(e.target.value))}
                    className={selectClass}
                  >
                    <option value={0}>–</option>
                    {freeValues(id).map((v, i) => (
                      <option key={`${v}-${i}`} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                ) : draft.scoreMethod === "point-buy" ? (
                  <div className="flex items-center justify-between gap-1">
                    <StepButton
                      label={`Lower ${label}`}
                      disabled={scores[id] <= POINT_BUY_MIN}
                      onClick={() => setScore(id, scores[id] - 1)}
                    >
                      −
                    </StepButton>
                    <span className="w-6 text-center text-sm tabular-nums">
                      {scores[id]}
                    </span>
                    <StepButton
                      label={`Raise ${label}`}
                      disabled={scores[id] >= POINT_BUY_MAX}
                      onClick={() => setScore(id, scores[id] + 1)}
                    >
                      +
                    </StepButton>
                  </div>
                ) : (
                  <NumberInput
                    key={draft.scoreMethod}
                    ariaLabel={label}
                    value={scores[id]}
                    min={3}
                    max={18}
                    onChange={(v) => setScore(id, v)}
                  />
                )}
              </div>
              <span className="w-20 text-right text-sm text-muted-foreground tabular-nums">
                {scores[id] ? (
                  <>
                    {bonus ? `+${bonus} → ` : ""}
                    <span className="font-medium text-foreground">
                      {total}
                    </span>{" "}
                    ({formatModifier(modifier(total))})
                  </>
                ) : (
                  "–"
                )}
              </span>
            </li>
          )
        })}
      </ul>
      {speciesById(draft.species) && classById(draft.class) ? (
        <p className="text-xs text-muted-foreground">
          Saving throws:{" "}
          {classById(draft.class)!.saves.map(abilityLabel).join(" and ")}.
        </p>
      ) : null}
    </div>
  )
}

function StepButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string
  disabled: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-8 items-center justify-center rounded-md border border-border text-base hover:bg-muted disabled:opacity-40"
    >
      {children}
    </button>
  )
}
