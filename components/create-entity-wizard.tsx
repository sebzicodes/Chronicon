"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { addDoc, collection, serverTimestamp } from "firebase/firestore"

import { builderFor } from "@/components/entity-builders"
import { inputClass, OptionList } from "@/components/form-fields"
import { SheetView } from "@/components/sheet-view"
import { WizardFrame } from "@/components/wizard-frame"
import { ENTITY_KINDS, type EntityKind } from "@/lib/entities"
import { addEntityToDungeon, setPartyCharacter } from "@/lib/entity-actions"
import { auth, db } from "@/lib/firebase"
import { SRD_ATTRIBUTION, SYSTEMS, type SystemId } from "@/lib/systems"

type Step = { id: string; title: string; hint: string }

/**
 * Full-screen creation for a character, NPC or creature. The first step
 * picks the rule system, which decides every step after it (see
 * components/entity-builders). With `dungeonId`, the system is fixed to the
 * dungeon's and the result is added to that dungeon when it's saved.
 */
export function CreateEntityWizard({
  kind,
  presetSystem,
  dungeonId,
}: {
  kind: EntityKind
  presetSystem?: SystemId
  dungeonId?: string
}) {
  const info = ENTITY_KINDS[kind]
  const router = useRouter()
  const [stepIndex, setStepIndex] = useState(0)
  const [system, setSystem] = useState<SystemId | null>(presetSystem ?? null)
  const [name, setName] = useState("")
  // The current system's draft; replaced whenever the system changes.
  const [sheetDraft, setSheetDraft] = useState<Record<string, unknown>>(() =>
    presetSystem ? builderFor(kind, presetSystem).initial(kind) : {}
  )
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const builder = system ? builderFor(kind, system) : null
  const builderSteps = builder?.steps(kind) ?? []

  const steps: Step[] = [
    ...(presetSystem
      ? []
      : [
          {
            id: "system",
            title: "Rule system",
            hint: `Which rules is this ${info.singularLower} built on? It decides the steps that follow, and it can only be used in dungeons running the same system.`,
          },
        ]),
    {
      id: "name",
      title: "Name",
      hint:
        kind === "character"
          ? "What's your character called?"
          : `What's this ${info.singularLower} called?`,
    },
    ...builderSteps,
    {
      id: "review",
      title: "Review",
      hint: "Check everything over. Go back to change anything.",
    },
  ]
  const step = steps[stepIndex]
  const isLastStep = stepIndex === steps.length - 1
  const builderStep = builderSteps.find((s) => s.id === step.id)

  function cancel() {
    if (
      (name.trim() || system !== presetSystem) &&
      !window.confirm(`Discard this ${info.singularLower}?`)
    )
      return
    router.push(
      dungeonId ? `/dungeons/${dungeonId}` : `/libraries/${info.collection}`
    )
  }

  function chooseSystem(id: SystemId) {
    if (id === system) return
    setSystem(id)
    setSheetDraft(builderFor(kind, id).initial(kind))
  }

  function validateStep(): string | null {
    if (step.id === "system" && !system) return "Pick a rule system."
    if (step.id === "name" && !name.trim()) return "Give it a name."
    return builderStep?.validate?.(sheetDraft) ?? null
  }

  function back() {
    setError(null)
    setStepIndex((index) => Math.max(0, index - 1))
  }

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
    if (!user || !system || !builder) {
      setError("You need to be signed in.")
      return
    }

    setSubmitting(true)
    try {
      const entity = {
        name: name.trim(),
        system,
        sheet: builder.toSheet(sheetDraft, kind),
      }
      const ref = await addDoc(collection(db, info.collection), {
        ...entity,
        owner: user.uid,
        createdAt: serverTimestamp(),
      })

      if (dungeonId) {
        if (kind === "character") {
          await setPartyCharacter(user, { id: ref.id, ...entity }, dungeonId)
        } else {
          await addEntityToDungeon(kind, { id: ref.id, ...entity }, dungeonId)
        }
        router.replace(`/dungeons/${dungeonId}`)
      } else {
        router.replace(`/libraries/${info.collection}/${ref.id}`)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
      setSubmitting(false)
    }
  }

  return (
    <WizardFrame
      heading={`New ${info.singularLower}`}
      stepTitles={steps.map((s) => s.title)}
      stepIndex={stepIndex}
      title={step.title}
      hint={step.hint}
      error={error}
      submitting={submitting}
      submitLabel={`Create ${info.singularLower}`}
      submittingLabel="Creating…"
      onCancel={cancel}
      onBack={back}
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
      ) : step.id === "name" ? (
        <input
          aria-label="Name"
          autoFocus
          maxLength={100}
          value={name}
          onChange={(event) => setName(event.target.value)}
          className={inputClass}
        />
      ) : step.id === "review" && system && builder ? (
        <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5">
          <h2 className="font-heading text-xl font-semibold">{name.trim()}</h2>
          <SheetView
            kind={kind}
            system={system}
            sheet={builder.toSheet(sheetDraft, kind)}
          />
        </div>
      ) : builderStep ? (
        <div key={builderStep.id}>
          {builderStep.render(sheetDraft, (patch) =>
            setSheetDraft((prev) => ({ ...prev, ...patch }))
          )}
        </div>
      ) : null}
    </WizardFrame>
  )
}
