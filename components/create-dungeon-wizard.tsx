"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import {
  addDoc,
  collection,
  doc,
  serverTimestamp,
  writeBatch,
} from "firebase/firestore"

import { inputClass, OptionList, textareaClass } from "@/components/form-fields"
import { ItemsEditor } from "@/components/items-editor"
import { WizardFrame } from "@/components/wizard-frame"
import { auth, db } from "@/lib/firebase"
import {
  DUNGEON_TYPES,
  DUNGEON_TYPE_CREATE_NEW,
  powerSystemLabel,
  type DungeonTypeId,
} from "@/lib/dungeon-options"
import { pickItemFields, type Item } from "@/lib/items"
import {
  SRD_ATTRIBUTION,
  SYSTEM_CREATE_NEW,
  SYSTEMS,
  type SystemId,
} from "@/lib/systems"

type Draft = {
  name: string
  type: DungeonTypeId | null
  system: SystemId | null
  worldStory: string
  items: Item[]
  equipment: string
  powerSystem: string
}

const EMPTY_DRAFT: Draft = {
  name: "",
  type: null,
  system: null,
  worldStory: "",
  items: [],
  equipment: "",
  powerSystem: "",
}

const STEPS = [
  "name",
  "type",
  "system",
  "worldStory",
  "items",
  "equipment",
  "powerSystem",
] as const

type Step = (typeof STEPS)[number]

/**
 * Temporary id for items held in memory before the dungeon is saved (not
 * crypto.randomUUID — that only exists on https/localhost, and the app is
 * previewed on phones over plain http on the LAN).
 */
function localId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

/**
 * Full-screen, multi-step dungeon creation (rendered by app/dungeons/new):
 * name → type → rule system → world story → items → equipment →
 * technology/magic. Writes one `dungeons` doc at the end and sends the DM to
 * that dungeon's dashboard.
 */
export function CreateDungeonWizard() {
  const router = useRouter()
  const [stepIndex, setStepIndex] = useState(0)
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  // Whether the items step's "Add item" form has input that isn't in the
  // list yet — we don't let the DM move on and silently lose it.
  const [itemUnsaved, setItemUnsaved] = useState(false)

  const step: Step = STEPS[stepIndex]
  const isLastStep = stepIndex === STEPS.length - 1
  const powerLabel = powerSystemLabel(draft.type ?? undefined)

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }))
  }

  function cancel() {
    const hasWork =
      draft.items.length > 0 ||
      itemUnsaved ||
      Object.values(draft).some(
        (value) => typeof value === "string" && value.trim()
      )
    if (hasWork && !window.confirm("Discard this dungeon?")) return
    router.push("/dungeons")
  }

  /** Returns an error message if the current step can't be left yet. */
  function validateStep(): string | null {
    if (step === "name" && !draft.name.trim())
      return "Give your dungeon a name."
    if (step === "type" && !draft.type) return "Pick a type of dungeon."
    if (step === "system" && !draft.system) return "Pick a rule system."
    if (step === "items" && itemUnsaved)
      return "You have an item that isn't added yet — tap Add item (or Clear) first."
    return null
  }

  function back() {
    if (
      step === "items" &&
      itemUnsaved &&
      !window.confirm("Discard the item you're working on?")
    )
      return
    setItemUnsaved(false)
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
      setItemUnsaved(false)
      setStepIndex((index) => index + 1)
      return
    }

    const user = auth.currentUser
    if (!user) {
      setError("You need to be signed in to create a dungeon.")
      return
    }

    setSubmitting(true)

    try {
      // `master` is set from the signed-in user's own uid — Firestore rules
      // (see firestore.rules) reject any create where this doesn't match
      // request.auth.uid, so this can't be spoofed to another user's id.
      const ref = await addDoc(collection(db, "dungeons"), {
        name: draft.name.trim(),
        type: draft.type,
        system: draft.system,
        worldStory: draft.worldStory.trim(),
        equipment: draft.equipment.trim(),
        powerSystem: draft.powerSystem.trim(),
        master: user.uid,
        players: [],
        createdAt: serverTimestamp(),
      })

      // Items live in a subcollection; write them all in one batch now that
      // the dungeon (and so its master) exists for the rules to check.
      if (draft.items.length > 0) {
        const batch = writeBatch(db)
        for (const item of draft.items) {
          batch.set(doc(collection(db, "dungeons", ref.id, "items")), {
            ...pickItemFields(item),
            createdAt: serverTimestamp(),
          })
        }
        await batch.commit()
      }

      router.replace(`/dungeons/${ref.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
      setSubmitting(false)
    }
  }

  const titles: Record<Step, { title: string; hint: string }> = {
    name: {
      title: "Name your dungeon",
      hint: "What will your players call it?",
    },
    type: {
      title: "Type of dungeon",
      hint: "When and where does it take place?",
    },
    system: {
      title: "Rule system",
      hint: "Strict rules or story first? Only characters, NPCs and creatures built on the same system can be used in this dungeon.",
    },
    worldStory: {
      title: "World story",
      hint: "The history, factions, and conflicts of your world. You can skip this and fill it in later.",
    },
    items: {
      title: "Items",
      hint: "Notable items players might find. Add as many as you like, or skip this and add them later.",
    },
    equipment: {
      title: "Equipment",
      hint: "Weapons, armor, and gear available in this world. Optional.",
    },
    powerSystem: {
      title: powerLabel,
      hint:
        powerLabel === "Magic"
          ? "How does magic work here? Who can use it, and what does it cost? Optional."
          : "What technology exists, and what are its limits? Optional.",
    },
  }

  return (
    <WizardFrame
      heading="New dungeon"
      stepTitles={STEPS.map((s) => titles[s].title)}
      stepIndex={stepIndex}
      title={titles[step].title}
      hint={titles[step].hint}
      error={error}
      submitting={submitting}
      submitLabel="Create dungeon"
      submittingLabel="Creating…"
      onCancel={cancel}
      onBack={back}
      onSubmit={onSubmit}
    >
      {step === "name" ? (
        <input
          id="dungeon-name"
          aria-label="Dungeon name"
          type="text"
          autoFocus
          maxLength={100}
          value={draft.name}
          onChange={(event) => update("name", event.target.value)}
          className={inputClass}
        />
      ) : step === "type" ? (
        <OptionList
          options={[...DUNGEON_TYPES, DUNGEON_TYPE_CREATE_NEW]}
          selected={draft.type}
          onSelect={(id) => update("type", id as DungeonTypeId)}
        />
      ) : step === "system" ? (
        <div className="flex flex-col gap-4">
          <OptionList
            options={[
              ...SYSTEMS.map((s) => ({
                id: s.id,
                label: s.label,
                meta: s.engine,
                description: s.description,
              })),
              SYSTEM_CREATE_NEW,
            ]}
            selected={draft.system}
            onSelect={(id) => update("system", id as SystemId)}
          />
          {draft.system === "strict" ? (
            <p className="text-xs text-muted-foreground">{SRD_ATTRIBUTION}</p>
          ) : null}
        </div>
      ) : step === "items" ? (
        <ItemsEditor
          items={draft.items}
          onUnsavedChange={setItemUnsaved}
          onSave={(item, id) =>
            update(
              "items",
              id
                ? draft.items.map((existing) =>
                    existing.id === id ? { ...item, id } : existing
                  )
                : [...draft.items, { ...item, id: localId() }]
            )
          }
          onRemove={(id) =>
            update(
              "items",
              draft.items.filter((existing) => existing.id !== id)
            )
          }
        />
      ) : (
        <textarea
          key={step}
          aria-label={titles[step].title}
          autoFocus
          value={draft[step]}
          onChange={(event) => update(step, event.target.value)}
          className={`${textareaClass} min-h-64`}
        />
      )}
    </WizardFrame>
  )
}
