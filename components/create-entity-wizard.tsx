"use client"

import { useRef, useState, type FormEvent } from "react"
import {
  collection,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore"

import { builderFor } from "@/components/entity-builders"
import {
  Field,
  inputClass,
  OptionList,
  textareaClass,
} from "@/components/form-fields"
import { PortraitThumb } from "@/components/portrait"
import { PortraitBuilder } from "@/components/portrait-builder"
import { SheetView } from "@/components/sheet-view"
import { PublicWordsWarning, VisibilityPicker } from "@/components/visibility"
import { Button } from "@/components/ui/button"
import { useWizardHistory, WizardFrame } from "@/components/wizard-frame"
import {
  ENTITY_KINDS,
  type EntityKind,
  type LibraryEntity,
  type Sheet,
} from "@/lib/entities"
import {
  addEntityToDungeon,
  setPartyCharacter,
  syncPartyCharacter,
} from "@/lib/entity-actions"
import { auth, db } from "@/lib/firebase"
import { keepDungeon } from "@/lib/dungeon-draft"
import { withTimeout } from "@/lib/save"
import { SRD_ATTRIBUTION, SYSTEMS, type SystemId } from "@/lib/systems"
import { alwaysCleanError } from "@/lib/moderation/filter"
import { extractText } from "@/lib/moderation/extract"
import type { EntityTemplate } from "@/lib/entity-templates"
import type { Rating } from "@/lib/moderation/publishing"
import type { Visibility } from "@/lib/visibility"
import {
  DEFAULT_PORTRAIT,
  sheetPortrait,
  type Portrait as PortraitData,
} from "@/lib/portrait"
import {
  suggestName,
  worldLabel,
  worldNames,
  WORLDS,
  type WorldId,
} from "@/lib/worlds"

type Step = { id: string; title: string; hint: string }

const KIND_OPTIONS: { id: EntityKind; label: string; description: string }[] = [
  {
    id: "character",
    label: "Player character",
    description: "A hero for you to play.",
  },
  {
    id: "npc",
    label: "NPC",
    description: "Someone the DM plays: allies, rivals, shopkeepers.",
  },
  {
    id: "creature",
    label: "Creature",
    description: "Beasts, monsters and threats.",
  },
]

/**
 * Full-screen creation for a character, NPC or creature, in this order:
 * game system → what you're making → world type → name → the system's
 * mechanics steps (components/entity-builders) → world details → review.
 * The system decides the slots and fields; the world decides what things
 * are called, the extra details asked for and the suggested names.
 *
 * Anything passed as a preset skips its step. With `dungeonId` (system and
 * world fixed to the dungeon's), the result is added to that dungeon; with
 * `dungeonId` and `editing`, it edits that dungeon's copy
 * (`dungeons/{id}/npcs|creatures/{editing.id}`) instead of a library entry.
 */
export function CreateEntityWizard({
  presetKind,
  presetSystem,
  presetWorld,
  dungeonId,
  editing,
  template,
  startAt,
}: {
  presetKind?: EntityKind
  presetSystem?: SystemId
  presetWorld?: WorldId
  dungeonId?: string
  /**
   * Edit an existing library entity: everything is pre-filled, the kind and
   * system are fixed (rules forbid changing the system), and saving updates
   * the doc instead of creating one. Pass presetKind/presetSystem with it.
   */
  editing?: LibraryEntity
  /**
   * Start from a ready-made one (lib/entity-templates.ts): pre-filled, but
   * saved as a new entry, and only when finished (leaving adds nothing).
   * Pass presetKind/presetSystem/presetWorld with it.
   */
  template?: EntityTemplate
  /** A step id to open on (e.g. "portrait"), once; Back still goes back. */
  startAt?: string
}) {
  const [stepIndex, setStepIndex] = useState(0)
  const [system, setSystem] = useState<SystemId | null>(presetSystem ?? null)
  const [kind, setKind] = useState<EntityKind | null>(presetKind ?? null)
  const [world, setWorld] = useState<WorldId | null>(
    presetWorld ?? editing?.world ?? null
  )
  const [name, setName] = useState(editing?.name ?? template?.name ?? "")
  // The current system × kind's draft; replaced when either changes.
  const [sheetDraft, setSheetDraft] = useState<Record<string, unknown>>(() =>
    editing
      ? // Stored sheets hold every draft field, so they load straight back in.
        { ...(editing.sheet as Record<string, unknown>) }
      : template
        ? { ...(template.sheet as Record<string, unknown>) }
        : presetSystem && presetKind
          ? builderFor(presetKind, presetSystem).initial(presetKind)
          : {}
  )
  // Characters only: the headshot (lib/portrait.ts), kept on the sheet.
  const [portrait, setPortrait] = useState<PortraitData>(
    () =>
      sheetPortrait(editing?.sheet) ??
      sheetPortrait(template?.sheet) ??
      DEFAULT_PORTRAIT
  )
  const [visibility, setVisibility] = useState<Visibility>(
    editing?.visibility ?? "private"
  )
  // Library entries only (a dungeon's copies follow the dungeon's rating).
  const [rating, setRating] = useState<Rating>(editing?.rating ?? "general")
  const [details, setDetails] = useState<Record<string, string>>(
    editing?.details ?? template?.details ?? {}
  )
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  // Doc ids reserved on the first Create, reused by retries (see lib/save.ts).
  const savedIds = useRef<{ collection: string; id: string; copyId: string }>(
    null
  )

  const info = kind ? ENTITY_KINDS[kind] : null
  const singular = info?.singularLower ?? "character"
  const names = worldNames(world ?? undefined)
  const builder = system && kind ? builderFor(kind, system) : null
  const builderSteps = builder && kind ? builder.steps(kind, names) : []
  const detailFields = kind && world ? names.details(kind) : []

  const steps: Step[] = [
    ...(presetSystem
      ? []
      : [
          {
            id: "system",
            title: "Game system",
            hint: "Which rules is this built on? It decides the steps that follow, and it can only be used in dungeons running the same system.",
          },
        ]),
    ...(presetKind
      ? []
      : [
          {
            id: "kind",
            title: "What are you making?",
            hint: "Each one is built differently.",
          },
        ]),
    ...(presetWorld
      ? []
      : [
          {
            id: "world",
            title: "World type",
            hint: "Where does it come from? The rules stay the same, but names, options and details change to fit the world.",
          },
        ]),
    {
      id: "name",
      title: "Name",
      hint:
        kind === "character"
          ? "What's your character called? Stuck? Get a suggestion that fits the world."
          : `What's this ${singular} called? Stuck? Get a suggestion that fits the world.`,
    },
    ...(kind === "character"
      ? [
          {
            id: "portrait",
            title: "Portrait",
            hint: "Design their headshot: face, hair, gear and colors. It shows on their card and their page, and you can change it any time.",
          },
        ]
      : []),
    ...builderSteps,
    ...(detailFields.length
      ? [
          {
            id: "world-details",
            title: `${worldLabel(world ?? undefined)} details`,
            hint: "World-specific details. All optional.",
          },
        ]
      : []),
    {
      id: "review",
      title: "Review",
      hint: "Check everything over and choose who can see it. Go back to change anything.",
    },
  ]
  // Open on `startAt` the first time the steps are known.
  const [jumped, setJumped] = useState(!startAt)
  if (!jumped) {
    setJumped(true)
    const index = steps.findIndex((s) => s.id === startAt)
    if (index > 0) setStepIndex(index)
  }
  const step = steps[Math.min(stepIndex, steps.length - 1)]
  /** The sheet as stored: the builder's fields, plus a character's portrait. */
  function storedSheet() {
    if (!builder || !kind) return {}
    const sheet = builder.toSheet(sheetDraft, kind)
    return kind === "character" ? { ...sheet, portrait } : sheet
  }
  const isLastStep = stepIndex >= steps.length - 1
  const builderStep = builderSteps.find((s) => s.id === step.id)

  function cancel(to?: string) {
    const started =
      name.trim() ||
      (system && system !== presetSystem) ||
      (kind && kind !== presetKind)
    const prompt = editing
      ? "Discard your changes?"
      : template
        ? `Stop editing? ${template.name} won't be added to your library.`
        : `Discard this ${singular}?`
    if ((editing || started) && !window.confirm(prompt)) return
    nav.leave(
      to ??
        (template && info
          ? // Back to the list it came from (same rules and world).
            `/libraries/${info.collection}/templates?system=${template.system}&world=${template.world}`
          : dungeonId
            ? `/dungeons/${dungeonId}`
            : info
              ? `/libraries/${info.collection}`
              : "/libraries")
    )
  }

  function chooseSystem(id: SystemId) {
    if (id === system) return
    setSystem(id)
    if (kind) setSheetDraft(builderFor(kind, id).initial(kind))
  }

  function chooseKind(id: EntityKind) {
    if (id === kind) return
    setKind(id)
    setDetails({})
    if (system) setSheetDraft(builderFor(id, system).initial(id))
  }

  function validateStep(): string | null {
    if (step.id === "system" && !system) return "Pick a game system."
    if (step.id === "kind" && !kind) return "Pick what you're making."
    if (step.id === "world" && !world) return "Pick a world type."
    if (step.id === "name" && !name.trim()) return "Give it a name."
    // Character names are seen by the whole table: always clean.
    if (step.id === "name" && kind === "character" && alwaysCleanError(name))
      return "That name contains words that aren't allowed here. Please choose another."
    return builderStep?.validate?.(sheetDraft) ?? null
  }

  function back() {
    setError(null)
    setStepIndex((index) => Math.max(0, index - 1))
  }

  const nav = useWizardHistory(stepIndex, back)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const stepError = validateStep()
    if (stepError) {
      setError(stepError)
      return
    }
    setError(null)

    if (!isLastStep) {
      setStepIndex((index) => index + 1)
      return
    }

    const user = auth.currentUser
    if (!user || !system || !kind || !world || !builder || !info) {
      setError("You need to be signed in.")
      return
    }

    setSubmitting(true)
    try {
      const entity = {
        name: name.trim(),
        system,
        world,
        visibility,
        sheet: storedSheet() as Sheet,
        details: Object.fromEntries(
          detailFields
            .map((f) => [f.id, (details[f.id] ?? "").trim()])
            .filter(([, value]) => value)
        ),
      }
      if (editing && dungeonId) {
        await withTimeout(
          updateDoc(
            doc(db, "dungeons", dungeonId, info.collection, editing.id),
            // Unlisted until checked again (lib/moderation).
            { ...entity, listed: false }
          )
        )
        await withTimeout(keepDungeon(dungeonId))
        nav.leave(
          `/dungeons/${dungeonId}?created=${info.collection}/${editing.id}`
        )
        return
      }
      if (editing) {
        await withTimeout(
          updateDoc(doc(db, info.collection, editing.id), {
            ...entity,
            rating,
            listed: false,
          })
        )
        // Keep the copy in any dungeon this character is played in current.
        if (kind === "character") {
          await withTimeout(
            syncPartyCharacter(user, { id: editing.id, ...entity })
          )
        }
        nav.leave(`/libraries/${info.collection}?updated=${editing.id}`)
        return
      }

      if (savedIds.current?.collection !== info.collection) {
        savedIds.current = {
          collection: info.collection,
          id: doc(collection(db, info.collection)).id,
          copyId: doc(collection(db, info.collection)).id,
        }
      }
      const ref = doc(db, info.collection, savedIds.current.id)
      await withTimeout(
        setDoc(ref, {
          ...entity,
          rating,
          owner: user.uid,
          createdAt: serverTimestamp(),
        })
      )

      if (dungeonId) {
        if (kind === "character") {
          await withTimeout(
            setPartyCharacter(user, { id: ref.id, ...entity }, dungeonId)
          )
        } else {
          await withTimeout(
            addEntityToDungeon(
              kind,
              { id: ref.id, ...entity },
              dungeonId,
              savedIds.current.copyId
            )
          )
          // Only the DM adds NPCs/creatures; that saves a template preview.
          await withTimeout(keepDungeon(dungeonId))
        }
        // Back to the lobby, with the new one outlined.
        nav.leave(
          kind === "character"
            ? `/dungeons/${dungeonId}?created=party`
            : `/dungeons/${dungeonId}?created=${info.collection}/${savedIds.current.copyId}`
        )
      } else {
        // Back to the full list, with the new one highlighted.
        nav.leave(`/libraries/${info.collection}?created=${ref.id}`)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
      setSubmitting(false)
    }
  }

  return (
    <WizardFrame
      heading={
        editing
          ? `Edit ${singular}`
          : `Create ${info ? singular : "a character, NPC or creature"}`
      }
      stepTitles={steps.map((s) => s.title)}
      stepIndex={stepIndex}
      title={step.title}
      hint={step.hint}
      error={error}
      submitting={submitting}
      submitLabel={editing ? "Save changes" : `Create ${singular}`}
      submittingLabel={editing ? "Saving…" : "Creating…"}
      onCancel={() => cancel()}
      onHome={() => cancel("/dashboard")}
      onBack={nav.back}
      onSubmit={onSubmit}
    >
      {step.id === "system" ? (
        <div className="flex flex-col gap-4">
          <OptionList
            options={SYSTEMS.map((s) => ({
              id: s.id,
              label: s.label,
              meta: s.engine,
              description: s.description,
            }))}
            selected={system}
            onSelect={(id) => chooseSystem(id as SystemId)}
          />
          {system === "strict" ? (
            <p className="text-xs text-muted-foreground">{SRD_ATTRIBUTION}</p>
          ) : null}
        </div>
      ) : step.id === "kind" ? (
        <OptionList
          options={KIND_OPTIONS}
          selected={kind}
          onSelect={(id) => chooseKind(id as EntityKind)}
        />
      ) : step.id === "world" ? (
        <OptionList
          options={WORLDS}
          selected={world}
          onSelect={(id) => setWorld(id as WorldId)}
        />
      ) : step.id === "name" && kind ? (
        <div className="flex flex-col gap-3">
          <input
            aria-label="Name"
            autoFocus
            maxLength={100}
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={inputClass}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="self-start"
            onClick={() => setName(suggestName(world ?? undefined, kind))}
          >
            Suggest a name
          </Button>
        </div>
      ) : step.id === "portrait" ? (
        <PortraitBuilder
          value={portrait}
          onChange={setPortrait}
          name={name.trim()}
        />
      ) : step.id === "world-details" ? (
        <div className="flex flex-col gap-4">
          {detailFields.map((f) => (
            <Field key={f.id} label={f.label} htmlFor={`detail-${f.id}`}>
              <textarea
                id={`detail-${f.id}`}
                placeholder={f.placeholder}
                maxLength={1000}
                value={details[f.id] ?? ""}
                onChange={(e) =>
                  setDetails({ ...details, [f.id]: e.target.value })
                }
                className={`${textareaClass} min-h-20`}
              />
            </Field>
          ))}
        </div>
      ) : step.id === "review" && system && kind && builder ? (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium">Who can see this</p>
            <VisibilityPicker
              value={visibility}
              onChange={setVisibility}
              rating={editing && dungeonId ? undefined : rating}
              onRatingChange={setRating}
            />
            <PublicWordsWarning
              visibility={visibility}
              text={extractText("characters", {
                name,
                details,
                sheet: storedSheet(),
              })}
            />
          </div>
          <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-4">
              {kind === "character" ? (
                <PortraitThumb portrait={portrait} className="size-20" />
              ) : null}
              <h2 className="font-heading text-xl font-semibold">
                {name.trim()}
              </h2>
            </div>
            <SheetView
              kind={kind}
              system={system}
              world={world ?? undefined}
              sheet={builder.toSheet(sheetDraft, kind)}
              details={details}
            />
          </div>
        </div>
      ) : builderStep ? (
        <div key={builderStep.id}>
          {builderStep.render(
            sheetDraft,
            (patch) => setSheetDraft((prev) => ({ ...prev, ...patch })),
            {
              name: name.trim(),
              world: world ?? undefined,
              uid: auth.currentUser?.uid ?? "",
            }
          )}
        </div>
      ) : null}
    </WizardFrame>
  )
}
