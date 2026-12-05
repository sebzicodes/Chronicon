"use client"

import { useRef, useState, type FormEvent } from "react"
import {
  collection,
  doc,
  serverTimestamp,
  setDoc,
  writeBatch,
} from "firebase/firestore"

import { inputClass, OptionList, textareaClass } from "@/components/form-fields"
import { ItemsEditor } from "@/components/items-editor"
import {
  DUNGEON_VISIBILITY_NOTE,
  ITEM_VISIBILITY_NOTE,
  PublicWordsWarning,
  VisibilityPicker,
} from "@/components/visibility"
import { useWizardHistory, WizardFrame } from "@/components/wizard-frame"
import type { OwnedEntity } from "@/hooks/use-library"
import { addEntityToDungeon, setPartyCharacter } from "@/lib/entity-actions"
import { ensureNamesChecked } from "@/lib/api"
import { alwaysCleanError } from "@/lib/moderation/filter"
import { auth, db } from "@/lib/firebase"
import {
  DUNGEON_TYPES,
  DUNGEON_TYPE_CREATE_NEW,
  powerSystemLabel,
  type DungeonTypeId,
} from "@/lib/dungeon-options"
import { pickItemFields, type Item } from "@/lib/items"
import { writeNotes } from "@/lib/dungeon-notes"
import { withTimeout } from "@/lib/save"
import type { Rating } from "@/lib/moderation/publishing"
import type { Visibility } from "@/lib/visibility"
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
  playerIntro: string
  worldStory: string
  items: Item[]
  equipment: string
  powerSystem: string
  visibility: Visibility
  rating: Rating
}

const EMPTY_DRAFT: Draft = {
  name: "",
  type: null,
  system: null,
  playerIntro: "",
  worldStory: "",
  items: [],
  equipment: "",
  powerSystem: "",
  visibility: "private",
  rating: "general",
}

const STEPS = [
  "name",
  "type",
  "system",
  "worldStory",
  "playerIntro",
  "items",
  "equipment",
  "powerSystem",
  "sharing",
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
 *
 * With `forEntity` (Create on the Dungeons dashboard while picking a dungeon
 * for a library entry) the rule system is locked to the entity's, the world
 * starts as its world, and the entity is added once the dungeon is saved: an
 * NPC/creature as a copy, a character as the DM's own party character.
 */
export function CreateDungeonWizard({
  forEntity,
}: {
  forEntity?: OwnedEntity
}) {
  const [stepIndex, setStepIndex] = useState(0)
  const [draft, setDraft] = useState<Draft>(() =>
    forEntity
      ? {
          ...EMPTY_DRAFT,
          type: forEntity.entity.world ?? null,
          system: forEntity.entity.system,
        }
      : EMPTY_DRAFT
  )
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  // Doc ids reserved on the first Create, reused by retries.
  const savedIds = useRef<{
    dungeon?: string
    items: Record<string, string>
    copy?: string
  }>({ items: {} })
  // Whether the items step's "Create item" form has input that isn't in the
  // list yet — we don't let the DM move on and silently lose it.
  const [itemUnsaved, setItemUnsaved] = useState(false)

  const step: Step = STEPS[stepIndex]
  const isLastStep = stepIndex === STEPS.length - 1
  const powerLabel = powerSystemLabel(draft.type ?? undefined)

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }))
  }

  function cancel(to?: string) {
    const hasWork =
      draft.items.length > 0 ||
      itemUnsaved ||
      Object.values(draft).some(
        (value) => typeof value === "string" && value.trim()
      )
    if (hasWork && !window.confirm("Discard this dungeon?")) return
    nav.leave(
      to ??
        (forEntity
          ? `/dungeons?use=${forEntity.info.collection}/${forEntity.entity.id}`
          : "/dungeons")
    )
  }

  /** Returns an error message if the current step can't be left yet. */
  function validateStep(): string | null {
    if (step === "name" && !draft.name.trim())
      return "Give your dungeon a name."
    // Dungeon names show up in invites: always clean (lib/moderation).
    if (step === "name" && alwaysCleanError(draft.name))
      return "That name contains words that aren't allowed here. Please choose another."
    if (step === "type" && !draft.type) return "Pick a type of dungeon."
    if (step === "system" && !draft.system) return "Pick a rule system."
    if (step === "items" && itemUnsaved)
      return "You have an item that isn't added yet — tap Create item (or Clear) first."
    return null
  }

  function back() {
    if (
      step === "items" &&
      itemUnsaved &&
      !window.confirm("Discard the item you're working on?")
    )
      return false
    setItemUnsaved(false)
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
      // Ids are reserved on the first attempt and reused by retries, so a
      // retry after a timeout can't create a second dungeon or duplicate
      // items (see lib/save.ts).
      savedIds.current.dungeon ??= doc(collection(db, "dungeons")).id
      const ref = doc(db, "dungeons", savedIds.current.dungeon)
      await withTimeout(
        setDoc(ref, {
          name: draft.name.trim(),
          type: draft.type,
          system: draft.system,
          playerIntro: draft.playerIntro.trim(),
          equipment: draft.equipment.trim(),
          visibility: draft.visibility,
          rating: draft.rating,
          master: user.uid,
          players: [],
          createdAt: serverTimestamp(),
        })
      )

      // The DM-only story and rules live in dungeons/{id}/dm/notes, out of
      // players' reach (lib/dungeon-notes.ts).
      await withTimeout(
        writeNotes(ref.id, {
          worldStory: draft.worldStory.trim(),
          powerSystem: draft.powerSystem.trim(),
        })
      )
      // Stamp the name as checked, so invites can carry it.
      await ensureNamesChecked("dungeons", ref.id).catch(() => {})

      // Items live in a subcollection; write them all in one batch now that
      // the dungeon (and so its master) exists for the rules to check.
      if (draft.items.length > 0) {
        const batch = writeBatch(db)
        for (const item of draft.items) {
          savedIds.current.items[item.id] ??= doc(
            collection(db, "dungeons", ref.id, "items")
          ).id
          const itemId = savedIds.current.items[item.id]
          batch.set(doc(db, "dungeons", ref.id, "items", itemId), {
            ...pickItemFields(item),
            createdAt: serverTimestamp(),
          })
        }
        await withTimeout(batch.commit())
      }

      if (forEntity) {
        const { info, entity } = forEntity
        if (info.kind === "character") {
          // setDoc on the DM's own party doc, so a retry just overwrites it.
          await withTimeout(setPartyCharacter(user, entity, ref.id))
        } else {
          savedIds.current.copy ??= doc(
            collection(db, "dungeons", ref.id, info.collection)
          ).id
          await withTimeout(
            addEntityToDungeon(info.kind, entity, ref.id, savedIds.current.copy)
          )
        }
      }

      nav.leave(`/dungeons/${ref.id}`)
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
      hint: forEntity
        ? `Locked to ${forEntity.entity.name}'s rule system, so they can join this dungeon.`
        : "Strict rules or story first? Only characters, NPCs and creatures built on the same system can be used in this dungeon.",
    },
    worldStory: {
      title: "World story",
      hint: "The history, factions, conflicts and secrets of your world. Only you see this. You can skip it and fill it in later.",
    },
    playerIntro: {
      title: "What the players know",
      hint: "The story so far, from the players' side: where they are, how they got here, what's going on. Players see only this until you reveal more. Optional.",
    },
    items: {
      title: "Items & gear",
      hint: "Items, equipment, technology and artifacts players might find, each built the same way. Add as many as you like, or skip this and add them later.",
    },
    equipment: {
      title: "Gear for sale",
      hint: "What gear can be bought or found in this world, in a few lines (shops, prices, what's rare). Players see this. Optional.",
    },
    powerSystem: {
      title: powerLabel,
      hint:
        powerLabel === "Magic"
          ? "How does magic work here? Who can use it, and what does it cost? Only you see this. Optional."
          : "What technology exists, and what are its limits? Only you see this. Optional.",
    },
    sharing: {
      title: "Sharing",
      hint: "Who can see this dungeon's world and story? You can change this later.",
    },
  }

  return (
    <WizardFrame
      heading={
        forEntity
          ? `Create a dungeon for ${forEntity.entity.name}`
          : "Create dungeon"
      }
      stepTitles={STEPS.map((s) => titles[s].title)}
      stepIndex={stepIndex}
      title={titles[step].title}
      hint={titles[step].hint}
      error={error}
      submitting={submitting}
      submitLabel="Create dungeon"
      submittingLabel="Creating…"
      onCancel={() => cancel()}
      onHome={() => cancel("/dashboard")}
      onBack={nav.back}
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
                disabled: !!forEntity && s.id !== forEntity.entity.system,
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
      ) : step === "sharing" ? (
        <div className="flex flex-col gap-2">
          <VisibilityPicker
            value={draft.visibility}
            onChange={(visibility) => update("visibility", visibility)}
            extraNote={DUNGEON_VISIBILITY_NOTE}
            rating={draft.rating}
            onRatingChange={(rating) => update("rating", rating)}
          />
          <PublicWordsWarning
            visibility={draft.visibility}
            text={[
              draft.name,
              draft.playerIntro,
              draft.equipment,
              draft.worldStory,
              draft.powerSystem,
            ].join("\n")}
          />
        </div>
      ) : step === "items" ? (
        <ItemsEditor
          items={draft.items}
          onUnsavedChange={setItemUnsaved}
          visibilityNote={ITEM_VISIBILITY_NOTE}
          catalog={{ world: draft.type ?? undefined }}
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
