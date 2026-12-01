"use client"

import { useEffect, useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import {
  addDoc,
  collection,
  doc,
  serverTimestamp,
  writeBatch,
} from "firebase/firestore"

import { Button } from "@/components/ui/button"
import { ItemsEditor } from "@/components/items-editor"
import { auth, db } from "@/lib/firebase"
import {
  DUNGEON_TYPES,
  DUNGEON_TYPE_CREATE_NEW,
  GAMEPLAY_CREATE_NEW,
  GAMEPLAY_MODES,
  powerSystemLabel,
  type DungeonTypeId,
  type GameplayId,
} from "@/lib/dungeon-options"
import { pickItemFields, type Item } from "@/lib/items"
import { cn } from "@/lib/utils"

const inputClass =
  "h-9 w-full rounded-md border border-border bg-background px-3 text-base outline-none md:text-sm focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

const textareaClass =
  "min-h-64 w-full rounded-md border border-border bg-background px-3 py-2 text-base outline-none md:text-sm focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

type Draft = {
  name: string
  type: DungeonTypeId | null
  gameplay: GameplayId | null
  worldStory: string
  items: Item[]
  equipment: string
  powerSystem: string
}

const EMPTY_DRAFT: Draft = {
  name: "",
  type: null,
  gameplay: null,
  worldStory: "",
  items: [],
  equipment: "",
  powerSystem: "",
}

const STEPS = [
  "name",
  "type",
  "gameplay",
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
 * name → type → gameplay → world story → items → equipment →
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

  // Start each step at the top of the page.
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [stepIndex])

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
    router.push("/dashboard")
  }

  /** Returns an error message if the current step can't be left yet. */
  function validateStep(): string | null {
    if (step === "name" && !draft.name.trim())
      return "Give your dungeon a name."
    if (step === "type" && !draft.type) return "Pick a type of dungeon."
    if (step === "gameplay" && !draft.gameplay) return "Pick a style of play."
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
        gameplay: draft.gameplay,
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
    gameplay: {
      title: "Gameplay",
      hint: "How much math versus how much storytelling?",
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
    <div className="flex min-h-svh flex-col">
      <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-xl flex-col gap-3 px-6 py-4">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm font-medium">New dungeon</p>
            <Button type="button" variant="ghost" size="sm" onClick={cancel}>
              Cancel
            </Button>
          </div>
          <div className="flex gap-1" aria-hidden="true">
            {STEPS.map((s, index) => (
              <div
                key={s}
                className={cn(
                  "h-1 flex-1 rounded-full",
                  index <= stepIndex ? "bg-primary" : "bg-muted"
                )}
              />
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Step {stepIndex + 1} of {STEPS.length} · {titles[step].title}
          </p>
        </div>
      </header>

      <form
        onSubmit={onSubmit}
        className="mx-auto flex w-full max-w-xl flex-1 flex-col px-6"
      >
        <div className="flex-1 py-10">
          <h1 className="font-heading text-2xl font-semibold">
            {titles[step].title}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {titles[step].hint}
          </p>

          <div className="mt-8">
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
            ) : step === "gameplay" ? (
              <OptionList
                options={[...GAMEPLAY_MODES, GAMEPLAY_CREATE_NEW]}
                selected={draft.gameplay}
                onSelect={(id) => update("gameplay", id as GameplayId)}
              />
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
                className={textareaClass}
              />
            )}
          </div>

          {error ? (
            <p className="mt-4 text-sm text-destructive">{error}</p>
          ) : null}
        </div>

        <div className="sticky bottom-0 -mx-6 flex justify-between gap-2 border-t border-border bg-background/95 px-6 py-4 backdrop-blur">
          <Button
            type="button"
            variant="outline"
            onClick={back}
            disabled={submitting || stepIndex === 0}
          >
            Back
          </Button>
          <Button type="submit" disabled={submitting}>
            {isLastStep
              ? submitting
                ? "Creating…"
                : "Create dungeon"
              : "Next"}
          </Button>
        </div>
      </form>
    </div>
  )
}

function OptionList({
  options,
  selected,
  onSelect,
}: {
  options: {
    id: string
    label: string
    description: string
    disabled?: boolean
  }[]
  selected: string | null
  onSelect: (id: string) => void
}) {
  return (
    <div role="radiogroup" className="flex flex-col gap-2">
      {options.map((option) => {
        const isSelected = option.id === selected
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={option.disabled}
            onClick={() => onSelect(option.id)}
            className={cn(
              "flex flex-col items-start gap-1 rounded-lg border px-4 py-3 text-left text-sm transition-colors",
              isSelected
                ? "border-primary bg-primary/10"
                : "border-border hover:bg-muted",
              option.disabled &&
                "cursor-not-allowed border-dashed opacity-50 hover:bg-transparent"
            )}
          >
            <span className="font-medium">{option.label}</span>
            <span className="text-xs text-muted-foreground">
              {option.description}
            </span>
          </button>
        )
      })}
    </div>
  )
}
