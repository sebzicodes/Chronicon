import Link from "next/link"

import { Tag } from "@/components/form-fields"
import type { EntityKind, Sheet } from "@/lib/entities"
import {
  BASIC_MOVES,
  HARM_MAX,
  STATS,
  formatStat,
  playbookById,
  type CreativeCharacterSheet,
  type CreativeThreatSheet,
} from "@/lib/narrative"
import {
  ABILITIES,
  abilityLabel,
  allSkills,
  backgroundById,
  challengeById,
  classById,
  formatModifier,
  modifier,
  proficiencyBonus,
  SKILLS,
  speciesById,
  type Abilities,
  type StrictCharacterSheet,
  type StrictStatBlock,
} from "@/lib/srd5"
import type { SystemId } from "@/lib/systems"

/** Read-only view of any sheet, for the library and review steps. */
export function SheetView({
  kind,
  system,
  sheet,
}: {
  kind: EntityKind
  system: SystemId
  sheet: Sheet
}) {
  if (system === "strict") {
    return (
      <div className="flex flex-col gap-6">
        {kind === "character" ? (
          <StrictCharacter sheet={sheet as StrictCharacterSheet} />
        ) : (
          <StrictBlock sheet={sheet as StrictStatBlock} />
        )}
        <p className="text-xs text-muted-foreground">
          Rules from the SRD 5.2, CC BY 4.0.{" "}
          <Link href="/licenses" className="underline">
            Licenses
          </Link>
        </p>
      </div>
    )
  }
  return kind === "character" ? (
    <CreativeCharacter sheet={sheet as CreativeCharacterSheet} />
  ) : (
    <CreativeThreat kind={kind} sheet={sheet as CreativeThreatSheet} />
  )
}

function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {title}
      </h3>
      {children}
    </section>
  )
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-lg border border-border px-2 py-2 text-center">
      <span className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </span>
      <span className="text-lg font-semibold tabular-nums">{value}</span>
    </div>
  )
}

function Text({ children }: { children: string }) {
  return children ? (
    <p className="text-sm whitespace-pre-wrap">{children}</p>
  ) : (
    <p className="text-sm text-muted-foreground">—</p>
  )
}

function AbilityGrid({ abilities }: { abilities: Abilities }) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
      {ABILITIES.map(({ id, short }) => (
        <div
          key={id}
          className="flex flex-col items-center rounded-lg border border-border px-2 py-2"
        >
          <span className="text-[10px] font-medium tracking-wide text-muted-foreground">
            {short}
          </span>
          <span className="text-lg font-semibold tabular-nums">
            {formatModifier(modifier(abilities[id]))}
          </span>
          <span className="text-xs text-muted-foreground tabular-nums">
            {abilities[id]}
          </span>
        </div>
      ))}
    </div>
  )
}

function StrictCharacter({ sheet }: { sheet: StrictCharacterSheet }) {
  const species = speciesById(sheet.species)
  const cls = classById(sheet.class)
  const background = backgroundById(sheet.background)
  const pb = proficiencyBonus(sheet.level)
  const skills = new Set(allSkills(sheet))

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Tag>Level {sheet.level}</Tag>
        {species ? <Tag>{species.label}</Tag> : null}
        {cls ? <Tag>{cls.label}</Tag> : null}
        {background ? <Tag>{background.label}</Tag> : null}
        <Tag>{sheet.alignment}</Tag>
      </div>
      <div className="grid grid-cols-4 gap-2">
        <Stat label="AC" value={sheet.armorClass} />
        <Stat label="HP" value={sheet.maxHp} />
        <Stat label="Speed" value={species?.speed ?? 30} />
        <Stat label="Prof." value={`+${pb}`} />
      </div>
      <Section title="Ability scores">
        <AbilityGrid abilities={sheet.abilities} />
      </Section>
      {cls ? (
        <Section title="Saving throws">
          <p className="text-sm">
            {cls.saves
              .map(
                (a) =>
                  `${abilityLabel(a)} ${formatModifier(modifier(sheet.abilities[a]) + pb)}`
              )
              .join(" · ")}
          </p>
        </Section>
      ) : null}
      <Section title="Skills">
        <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
          {SKILLS.map((skill) => {
            const proficient = skills.has(skill.id)
            const bonus =
              modifier(sheet.abilities[skill.ability]) + (proficient ? pb : 0)
            return (
              <li
                key={skill.id}
                className={proficient ? "font-medium" : "text-muted-foreground"}
              >
                {proficient ? "● " : "○ "}
                {skill.label} {formatModifier(bonus)}
              </li>
            )
          })}
        </ul>
      </Section>
      {species ? (
        <Section title={`${species.label} traits`}>
          <p className="text-sm">{species.traits}</p>
        </Section>
      ) : null}
      <Section title="Backstory">
        <Text>{sheet.backstory}</Text>
      </Section>
    </>
  )
}

function StrictBlock({ sheet }: { sheet: StrictStatBlock }) {
  const cr = challengeById(sheet.challenge)
  return (
    <>
      <p className="text-sm text-muted-foreground italic">
        {sheet.size} {sheet.creatureType.toLowerCase()},{" "}
        {sheet.alignment.toLowerCase()}
      </p>
      <div className="grid grid-cols-3 gap-2">
        <Stat label="AC" value={sheet.armorClass} />
        <Stat label="HP" value={sheet.hitPoints} />
        <Stat label="CR" value={sheet.challenge} />
      </div>
      <p className="text-sm">
        <span className="font-medium">Speed</span> {sheet.speed}
        {cr ? (
          <>
            {" · "}
            <span className="font-medium">Proficiency</span> +{cr.pb}
            {" · "}
            <span className="font-medium">XP</span> {cr.xp.toLocaleString()}
          </>
        ) : null}
      </p>
      <AbilityGrid abilities={sheet.abilities} />
      <Section title="Traits">
        <Text>{sheet.traits}</Text>
      </Section>
      <Section title="Actions">
        <Text>{sheet.actions}</Text>
      </Section>
      <Section title="Description">
        <Text>{sheet.description}</Text>
      </Section>
    </>
  )
}

function CreativeCharacter({ sheet }: { sheet: CreativeCharacterSheet }) {
  const playbook = playbookById(sheet.playbook)
  const moves = playbook?.moves.filter((m) => sheet.moves.includes(m.id)) ?? []
  return (
    <div className="flex flex-col gap-6">
      {playbook ? (
        <div className="flex flex-wrap gap-2">
          <Tag>{playbook.label}</Tag>
          <Tag>Harm 0 / {HARM_MAX}</Tag>
        </div>
      ) : null}
      <div className="grid grid-cols-5 gap-2">
        {STATS.map(({ id, label }) => (
          <Stat key={id} label={label} value={formatStat(sheet.stats[id])} />
        ))}
      </div>
      <Section title="Playbook moves">
        <ul className="flex flex-col gap-2 text-sm">
          {moves.map((m) => (
            <li key={m.id}>
              <span className="font-medium">{m.name}.</span> {m.text}
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Basic moves">
        <p className="text-sm text-muted-foreground">
          {BASIC_MOVES.map((m) => m.name).join(" · ")}
        </p>
      </Section>
      <Section title="Look">
        <Text>{sheet.look}</Text>
      </Section>
      <Section title="Drive">
        <Text>{sheet.drive}</Text>
      </Section>
      <Section title="Bonds">
        <Text>{sheet.bonds}</Text>
      </Section>
    </div>
  )
}

function CreativeThreat({
  kind,
  sheet,
}: {
  kind: EntityKind
  sheet: CreativeThreatSheet
}) {
  return (
    <div className="flex flex-col gap-6">
      {sheet.role || sheet.tags.length ? (
        <div className="flex flex-wrap gap-2">
          {sheet.role ? <Tag>{sheet.role}</Tag> : null}
          {sheet.tags.map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </div>
      ) : null}
      <div className="grid grid-cols-3 gap-2">
        <Stat label="Takes" value={sheet.harm} />
        <Stat label="Armor" value={sheet.armor} />
        <Stat label="Deals" value={sheet.damage} />
      </div>
      <Section title={kind === "npc" ? "Wants" : "Instinct"}>
        <Text>{sheet.drive}</Text>
      </Section>
      <Section title="Moves">
        {sheet.moves ? (
          <ul className="flex list-disc flex-col gap-1 pl-5 text-sm">
            {sheet.moves
              .split("\n")
              .filter((line) => line.trim())
              .map((line, i) => (
                <li key={i}>{line}</li>
              ))}
          </ul>
        ) : (
          <Text>{""}</Text>
        )}
      </Section>
      <Section title="Description">
        <Text>{sheet.description}</Text>
      </Section>
    </div>
  )
}
