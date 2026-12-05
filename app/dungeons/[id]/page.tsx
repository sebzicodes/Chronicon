"use client"

import { useParams, useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useState, type FormEvent } from "react"
import {
  ArrowDown01Icon,
  BookOpen01Icon,
  Mail01Icon,
  MapsIcon,
  MaskTheaterIcon,
  MonsterIcon,
  Package01Icon,
  QuillWrite01Icon,
  Scroll01Icon,
  Sword01Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type { User } from "firebase/auth"
import { deleteField, doc, onSnapshot, updateDoc } from "firebase/firestore"

import { Button } from "@/components/ui/button"
import { AccordionSection } from "@/components/accordion-section"
import { AppHeader } from "@/components/app-header"
import { PageAccent } from "@/components/app-page"
import { DungeonEntityList } from "@/components/dungeon-entity-list"
import { DungeonItemsPanel } from "@/components/dungeon-items-panel"
import { DungeonInviteFriends } from "@/components/dungeon-invite-friends"
import { DungeonLorePanel } from "@/components/dungeon-lore-panel"
import {
  DungeonMapsPanel,
  DungeonSharedMaps,
} from "@/components/dungeon-maps-panel"
import { PartyList, YourCharacter } from "@/components/dungeon-party-panel"
import {
  SharedItems,
  SharedKnowledge,
} from "@/components/dungeon-shared-content"
import {
  DUNGEON_VISIBILITY_NOTE,
  VisibilityControl,
} from "@/components/visibility"
import { readVisibility } from "@/lib/visibility"
import { notesRef, writeNotes, type DungeonNotes } from "@/lib/dungeon-notes"
import { OptionList } from "@/components/form-fields"
import { useRequireAuth } from "@/hooks/use-require-auth"
import { useDungeonCounts } from "@/hooks/use-dungeon-counts"
import { useOpenSections } from "@/hooks/use-open-sections"
import { ReportButton } from "@/components/report-button"
import { ensureNamesChecked } from "@/lib/api"
import { alwaysCleanError } from "@/lib/moderation/filter"
import { useDungeonEntryPublisher } from "@/components/publish-watcher"
import { db } from "@/lib/firebase"
import { cn } from "@/lib/utils"
import { dungeonTypeById, powerSystemLabel } from "@/lib/dungeon-options"
import { isWorldId } from "@/lib/worlds"
import {
  isSystemId,
  SRD_ATTRIBUTION,
  SYSTEMS,
  systemTag,
  type SystemId,
} from "@/lib/systems"

const inputClass =
  "h-9 w-full rounded-md border border-border bg-background px-3 text-base outline-none md:text-sm focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

const textareaClass =
  "min-h-28 w-full rounded-md border border-border bg-background px-3 py-2 text-base outline-none md:text-sm focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

// Older dungeons (created before the wizard) only have name/master, so every
// other field is optional here.
type DungeonDoc = {
  name: string
  master: string
  type?: string
  /** Rule system. Missing on dungeons made before systems existed. */
  system?: string
  /** The story so far, as the players know it (players see this). */
  playerIntro?: string
  equipment?: string
  /**
   * Legacy: DM-only text now lives in dm/notes (lib/dungeon-notes.ts); old
   * dungeons still have it here until the master opens the lobby.
   */
  worldStory?: string
  powerSystem?: string
  players?: string[]
  visibility?: string
  /** Template preview not saved yet (lib/dungeon-draft.ts). */
  draft?: boolean
}

type EditableField = "playerIntro" | "worldStory" | "equipment" | "powerSystem"

type Draft = { name: string } & Record<EditableField, string>

/**
 * The dungeon lobby. The master sees everything in the dungeon at a glance
 * (story, lore, backstories, items, NPCs, creatures, players), can add to
 * any of it, and starts the game from the bottom. Players and visitors see
 * what's been shared with them. `?created={section}/{id}` (after a create
 * form) outlines the new entry and scrolls to it.
 */
export default function DungeonDashboardPage() {
  return (
    <Suspense>
      <DungeonLobby />
    </Suspense>
  )
}

function DungeonLobby() {
  const { id } = useParams<{ id: string }>()
  const [createdSection, createdId] = (
    useSearchParams().get("created") ?? ""
  ).split("/")
  const { user, loading } = useRequireAuth()
  const router = useRouter()

  const [dungeon, setDungeon] = useState<DungeonDoc | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [draft, setDraft] = useState<Draft | null>(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  const [copied, setCopied] = useState(false)
  // The DM's private notes (world story, magic/tech); master only.
  const [notes, setNotes] = useState<DungeonNotes | null | undefined>(undefined)
  const masterView = !!user && !!dungeon && dungeon.master === user.uid

  useEffect(() => {
    if (!masterView) return
    return onSnapshot(
      notesRef(id),
      (snapshot) => {
        const data = snapshot.data()
        setNotes(
          data
            ? {
                worldStory: String(data.worldStory ?? ""),
                powerSystem: String(data.powerSystem ?? ""),
              }
            : null
        )
      },
      () => setNotes(null)
    )
  }, [masterView, id])

  // Older dungeons kept the DM-only text on the dungeon doc, where players
  // can read it. Move it into the private notes the first time the master
  // opens the lobby.
  useEffect(() => {
    if (!masterView || notes === undefined || !dungeon) return
    if (dungeon.worldStory === undefined && dungeon.powerSystem === undefined)
      return
    const move = notes
      ? Promise.resolve()
      : writeNotes(id, {
          worldStory: dungeon.worldStory ?? "",
          powerSystem: dungeon.powerSystem ?? "",
        })
    move
      .then(() =>
        updateDoc(doc(db, "dungeons", id), {
          worldStory: deleteField(),
          powerSystem: deleteField(),
          listed: false,
        })
      )
      .catch(() => {})
  }, [masterView, notes, dungeon, id])
  const counts = useDungeonCounts(id, !!user && dungeon?.master === user.uid)

  // Collapsible sections, remembered per dungeon. Coming back from a create
  // form opens the section the new entry is in.
  const createdOpens =
    createdSection === "party" ? "your-character" : createdSection || undefined
  const sectionsOpen = useOpenSections(`lobby-open:${id}`, createdOpens)
  const section = (key: string) => ({
    id: key,
    open: sectionsOpen.open.includes(key),
    onToggle: () => sectionsOpen.toggle(key),
  })

  // Back from creating a party character: show it.
  useEffect(() => {
    if (createdSection !== "party" || !dungeon) return
    document
      .getElementById("your-character")
      ?.scrollIntoView({ behavior: "smooth", block: "center" })
  }, [createdSection, dungeon])

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login")
    }
  }, [loading, user, router])

  useEffect(() => {
    if (!user || !id) return

    return onSnapshot(
      doc(db, "dungeons", id),
      (snapshot) => {
        if (!snapshot.exists()) {
          setNotFound(true)
          return
        }
        setDungeon(snapshot.data() as DungeonDoc)
      },
      (err) => {
        // Denied: the user isn't the master or a player and the dungeon
        // isn't shared (or was just made private while they were viewing).
        if (err.code === "permission-denied") setNotFound(true)
        else setLoadError(err.message)
      }
    )
  }, [user, id])

  // While the DM is here, their Public entries get checked and listed.
  useDungeonEntryPublisher(id, !!user && dungeon?.master === user.uid)

  if (loading || !user) {
    return (
      <div className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">
        Loading…
      </div>
    )
  }

  const isMaster = dungeon?.master === user.uid
  // Neither master nor player: seeing it because it's shared by link/public.
  const isPlayer = dungeon?.players?.includes(user.uid) ?? false
  const typeLabel = dungeonTypeById(dungeon?.type)?.label
  const world = isWorldId(dungeon?.type) ? dungeon.type : undefined
  const system: SystemId | undefined = isSystemId(dungeon?.system)
    ? dungeon.system
    : undefined
  const powerLabel = powerSystemLabel(dungeon?.type)
  const highlight = (section: string) =>
    createdSection === section ? createdId : undefined

  /** A story field's text, wherever it's stored. */
  function storyText(field: EditableField) {
    if (!dungeon) return ""
    if (field === "worldStory" || field === "powerSystem")
      return notes?.[field] ?? dungeon[field] ?? ""
    return dungeon[field] ?? ""
  }

  function startEditing() {
    if (!dungeon) return
    setSaveError(null)
    setDraft({
      name: dungeon.name,
      playerIntro: storyText("playerIntro"),
      worldStory: storyText("worldStory"),
      equipment: storyText("equipment"),
      powerSystem: storyText("powerSystem"),
    })
  }

  async function onSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!draft) return

    const name = draft.name.trim()
    if (!name) {
      setSaveError("Give your dungeon a name.")
      return
    }
    // Dungeon names show up in invites: always clean (lib/moderation).
    if (alwaysCleanError(name)) {
      setSaveError(
        "That name contains words that aren't allowed here. Please choose another."
      )
      return
    }

    setSaveError(null)
    setSaving(true)
    try {
      await writeNotes(id, {
        worldStory: draft.worldStory.trim(),
        powerSystem: draft.powerSystem.trim(),
      })
      await updateDoc(doc(db, "dungeons", id), {
        // An edit unlists a public dungeon until it's checked again
        // (lib/moderation; the header's publish watcher re-checks it).
        listed: false,
        name,
        playerIntro: draft.playerIntro.trim(),
        equipment: draft.equipment.trim(),
        // DM-only text lives in the private notes, never on this doc.
        worldStory: deleteField(),
        powerSystem: deleteField(),
        // Any edit saves a template preview.
        draft: false,
      })
      // Stamp the (new) name as checked, so invites can carry it.
      await ensureNamesChecked("dungeons", id).catch(() => {})
      setDraft(null)
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Something went wrong.")
    } finally {
      setSaving(false)
    }
  }

  async function copyInviteLink() {
    const link = `${window.location.origin}/dungeons/${id}/join`
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt("Copy this invite link:", link)
    }
  }

  const allSections = [
    "story",
    "your-character",
    "lore",
    "backstory",
    "items",
    "maps",
    "npcs",
    "creatures",
    "have",
    "know",
  ]

  const sections: {
    field: EditableField
    title: string
    /** Whether players see it. */
    shared: boolean
  }[] = [
    { field: "playerIntro", title: "What the players know", shared: true },
    { field: "worldStory", title: "World story", shared: false },
    { field: "equipment", title: "Gear for sale", shared: true },
    { field: "powerSystem", title: powerLabel, shared: false },
  ]

  return (
    <div className="accent-ember isolate flex min-h-svh flex-col">
      <AppHeader user={user} back={{ href: "/dungeons", label: "Dungeons" }} />
      <div className="relative flex flex-1 flex-col">
        <PageAccent />
        <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-12">
          {notFound ? (
            <p className="text-muted-foreground">
              That dungeon doesn&apos;t exist, or it&apos;s private.
            </p>
          ) : loadError ? (
            <p className="text-sm text-destructive">{loadError}</p>
          ) : !dungeon ? (
            <p className="text-sm text-muted-foreground">Loading…</p>
          ) : draft ? (
            <form
              onSubmit={onSave}
              className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6"
            >
              <div className="flex flex-col gap-1.5">
                <label htmlFor="dungeon-name" className="text-sm font-medium">
                  Dungeon name
                </label>
                <input
                  id="dungeon-name"
                  type="text"
                  autoFocus
                  required
                  maxLength={100}
                  value={draft.name}
                  onChange={(event) =>
                    setDraft({ ...draft, name: event.target.value })
                  }
                  className={inputClass}
                />
              </div>

              {sections.map(({ field, title, shared }) => (
                <div key={field} className="flex flex-col gap-1.5">
                  <label
                    htmlFor={`dungeon-${field}`}
                    className="flex items-baseline justify-between gap-2 text-sm font-medium"
                  >
                    {title}
                    <span className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                      {shared ? "Players see this" : "Only you"}
                    </span>
                  </label>
                  <textarea
                    id={`dungeon-${field}`}
                    value={draft[field]}
                    onChange={(event) =>
                      setDraft({ ...draft, [field]: event.target.value })
                    }
                    className={textareaClass}
                  />
                </div>
              ))}

              {saveError ? (
                <p className="text-sm text-destructive">{saveError}</p>
              ) : null}

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDraft(null)}
                  disabled={saving}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? "Saving…" : "Save"}
                </Button>
              </div>
            </form>
          ) : (
            <>
              <header className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-border bg-card p-6">
                <div>
                  <p className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                    {isMaster ? "Dungeon lobby · You're the DM" : "Dungeon"}
                  </p>
                  <h1 className="mt-1 font-heading text-2xl font-semibold">
                    {dungeon.name}
                  </h1>
                  <div className="mt-2 flex flex-wrap gap-2 text-xs">
                    {typeLabel ? <Tag>{typeLabel}</Tag> : null}
                    {system ? <Tag>{systemTag(system)}</Tag> : null}
                    {isPlayer ? <Tag>You&apos;re a player</Tag> : null}
                    {!isMaster && !isPlayer ? <Tag>Shared with you</Tag> : null}
                  </div>
                  {isMaster ? (
                    <div className="mt-4 max-w-sm">
                      <VisibilityControl
                        value={readVisibility(dungeon.visibility)}
                        shareUrl={`/dungeons/${id}`}
                        extraNote={DUNGEON_VISIBILITY_NOTE}
                        docPath={`dungeons/${id}`}
                        withRating
                        onChange={(visibility) =>
                          updateDoc(doc(db, "dungeons", id), {
                            visibility,
                            draft: false,
                          })
                        }
                      />
                    </div>
                  ) : null}
                </div>
                {isMaster ? (
                  <Button variant="outline" onClick={startEditing}>
                    Edit setup
                  </Button>
                ) : null}
              </header>

              {isMaster && dungeon.draft ? <DraftBanner /> : null}

              {isMaster || isPlayer ? (
                <div className="flex justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => sectionsOpen.setAll(allSections)}
                  >
                    Expand all
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => sectionsOpen.setAll([])}
                  >
                    Collapse all
                  </Button>
                </div>
              ) : null}

              {isMaster && !system ? <ChooseSystem dungeonId={id} /> : null}

              {isMaster ? (
                <div className="flex flex-col gap-8">
                  <SectionGroup
                    title="The world"
                    note="The setting, its history and what can be found in it"
                  >
                    <AccordionSection
                      {...section("story")}
                      accent="ember"
                      icon={BookOpen01Icon}
                      title="Story"
                      summary={`What the players know · World story · Gear for sale · ${powerLabel}`}
                      count={null}
                    >
                      <div className="flex flex-col gap-5">
                        {sections.map(({ field, title, shared }) => (
                          <div key={field}>
                            <div className="flex items-baseline justify-between gap-2">
                              <h3 className="text-sm font-semibold">{title}</h3>
                              <span className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                                {shared ? "Players see this" : "Only you"}
                              </span>
                            </div>
                            {storyText(field) ? (
                              <p className="mt-1 text-sm whitespace-pre-wrap">
                                {storyText(field)}
                              </p>
                            ) : (
                              <p className="mt-1 text-sm text-muted-foreground">
                                Nothing here yet.
                              </p>
                            )}
                          </div>
                        ))}
                        <Button
                          variant="outline"
                          size="sm"
                          className="self-start"
                          onClick={startEditing}
                        >
                          Edit setup
                        </Button>
                      </div>
                    </AccordionSection>
                    <AccordionSection
                      {...section("lore")}
                      accent="arcane"
                      icon={Scroll01Icon}
                      title="Lore"
                      summary="History, places, legends and rumors"
                      count={counts.lore}
                    >
                      <DungeonLorePanel
                        dungeonId={id}
                        kind="lore"
                        highlightId={highlight("lore")}
                        bare
                      />
                    </AccordionSection>
                    <AccordionSection
                      {...section("items")}
                      accent="gold"
                      icon={Package01Icon}
                      title="Items & gear"
                      summary="Items, equipment, technology and artifacts"
                      count={counts.items}
                    >
                      <DungeonItemsPanel dungeonId={id} world={world} bare />
                    </AccordionSection>
                    <AccordionSection
                      {...section("maps")}
                      accent="sky"
                      icon={MapsIcon}
                      title="Maps"
                      summary="The world, its regions and every place to explore"
                      count={counts.maps}
                    >
                      {world ? (
                        <DungeonMapsPanel
                          user={user}
                          dungeonId={id}
                          world={world}
                        />
                      ) : (
                        <p className="text-sm text-muted-foreground">
                          This dungeon has no world type, so maps can&apos;t be
                          matched to it.
                        </p>
                      )}
                    </AccordionSection>
                  </SectionGroup>

                  <SectionGroup
                    title="Who lives here"
                    note="The people and creatures your players will meet"
                  >
                    <AccordionSection
                      {...section("npcs")}
                      accent="teal"
                      icon={MaskTheaterIcon}
                      title="NPCs"
                      summary="The people who live here"
                      count={counts.npcs}
                    >
                      <DungeonEntityList
                        uid={user.uid}
                        dungeonId={id}
                        kind="npc"
                        system={system}
                        world={world}
                        emptyText="No NPCs yet. Who lives in this world?"
                        highlightId={highlight("npcs")}
                        bare
                      />
                    </AccordionSection>
                    <AccordionSection
                      {...section("backstory")}
                      accent="rose"
                      icon={QuillWrite01Icon}
                      title="Backstories"
                      summary="Who the people of this world were before the story"
                      count={counts.backstory}
                    >
                      <DungeonLorePanel
                        dungeonId={id}
                        kind="backstory"
                        highlightId={highlight("backstory")}
                        bare
                      />
                    </AccordionSection>
                    <AccordionSection
                      {...section("creatures")}
                      accent="moss"
                      icon={MonsterIcon}
                      title="Creatures"
                      summary="What lurks in the dark"
                      count={counts.creatures}
                    >
                      <DungeonEntityList
                        uid={user.uid}
                        dungeonId={id}
                        kind="creature"
                        system={system}
                        world={world}
                        emptyText="No creatures yet. What lurks in the dark?"
                        highlightId={highlight("creatures")}
                        bare
                      />
                    </AccordionSection>
                  </SectionGroup>
                </div>
              ) : (
                <div className="flex flex-col gap-8">
                  <SectionGroup title="The story">
                    <AccordionSection
                      {...section("story")}
                      accent="ember"
                      icon={BookOpen01Icon}
                      title="The story so far"
                      summary="What your characters know as they arrive"
                      count={null}
                    >
                      {dungeon.playerIntro ? (
                        <p className="text-sm whitespace-pre-wrap">
                          {dungeon.playerIntro}
                        </p>
                      ) : (
                        <p className="text-sm text-muted-foreground">
                          Your DM hasn&apos;t written the opening yet.
                          You&apos;ll learn more when the adventure begins.
                        </p>
                      )}
                    </AccordionSection>
                    <AccordionSection
                      {...section("know")}
                      accent="arcane"
                      icon={Scroll01Icon}
                      title="What you know"
                      summary="Lore, people and creatures your characters have learned of"
                      count={null}
                    >
                      <SharedKnowledge
                        dungeonId={id}
                        mode={isPlayer ? "revealed" : "shared"}
                      />
                    </AccordionSection>
                    <AccordionSection
                      {...section("maps")}
                      accent="sky"
                      icon={MapsIcon}
                      title="Maps"
                      summary="The maps your DM has shared"
                      count={null}
                    >
                      <DungeonSharedMaps
                        dungeonId={id}
                        mode={isPlayer ? "revealed" : "shared"}
                      />
                    </AccordionSection>
                  </SectionGroup>

                  <SectionGroup title={isPlayer ? "You" : "Gear"}>
                    {isPlayer ? (
                      <AccordionSection
                        {...section("your-character")}
                        accent="indigo"
                        icon={Sword01Icon}
                        title="Your character"
                        summary="Who you're playing in this dungeon"
                        count={null}
                      >
                        <YourCharacter
                          user={user}
                          dungeonId={id}
                          system={system}
                          world={world}
                          bare
                        />
                      </AccordionSection>
                    ) : null}
                    <AccordionSection
                      {...section("have")}
                      accent="gold"
                      icon={Package01Icon}
                      title="What you have"
                      summary="Gear in this world and items you've been given"
                      count={null}
                    >
                      <div className="flex flex-col gap-4">
                        <div>
                          <h3 className="text-sm font-semibold">
                            Gear for sale
                          </h3>
                          <p className="mt-1 text-sm whitespace-pre-wrap text-muted-foreground">
                            {dungeon.equipment ||
                              "Your DM hasn't listed the gear of this world yet."}
                          </p>
                        </div>
                        <div>
                          <h3 className="mb-2 text-sm font-semibold">
                            Items &amp; gear you&apos;ve found
                          </h3>
                          <SharedItems
                            dungeonId={id}
                            mode={isPlayer ? "revealed" : "shared"}
                          />
                        </div>
                      </div>
                    </AccordionSection>
                  </SectionGroup>
                </div>
              )}

              {!isMaster && !isPlayer ? (
                <section className="flex flex-col gap-2 rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">
                  <p>
                    You&apos;re viewing a shared dungeon. To play in it, ask the
                    DM for an invite link.
                  </p>
                  <ReportButton
                    kind="content"
                    path={`dungeons/${id}`}
                    label="Report this dungeon"
                  />
                </section>
              ) : null}

              {isMaster ? (
                <Lobby
                  user={user}
                  dungeonId={id}
                  dungeonName={dungeon.name}
                  players={dungeon.players ?? []}
                  copied={copied}
                  onCopyLink={copyInviteLink}
                />
              ) : null}
            </>
          )}
        </main>
      </div>
    </div>
  )
}

/** A labelled group of related lobby sections. */
function SectionGroup({
  title,
  note,
  children,
}: {
  title: string
  note?: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="sec-group flex items-stretch gap-3 px-1">
        <span aria-hidden className="sec-bar w-1 shrink-0 rounded-full" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3">
            <h2 className="font-heading text-sm font-semibold tracking-wider uppercase">
              {title}
            </h2>
            <span aria-hidden className="h-px flex-1 bg-border" />
          </div>
          {note ? (
            <p className="text-xs text-muted-foreground">{note}</p>
          ) : null}
        </div>
      </div>
      {children}
    </div>
  )
}

/** Shown to the DM while a template dungeon is still a preview. */
function DraftBanner() {
  return (
    <section className="rounded-xl border border-primary/60 bg-primary/5 p-4 text-sm">
      <p className="font-medium">Template preview: not saved yet</p>
      <p className="mt-1 text-muted-foreground">
        Edit anything here (the setup, lore, items, NPCs, creatures) or have a
        player join with your invite link, and it&apos;s saved to Your dungeons.
        Previews left untouched are cleared after a day.
      </p>
    </section>
  )
}

/**
 * The DM's lobby, at the bottom of the page: who's joined (and their
 * characters), the invite link, inviting friends, and Begin the Adventure.
 * Live play (map, session log, dice) isn't built yet, so beginning only
 * says so for now.
 */
function Lobby({
  user,
  dungeonId,
  dungeonName,
  players,
  copied,
  onCopyLink,
}: {
  user: User
  dungeonId: string
  dungeonName: string
  players: string[]
  copied: boolean
  onCopyLink: () => void
}) {
  const [pressed, setPressed] = useState(false)
  const [inviting, setInviting] = useState(false)
  const count = players.length

  return (
    <section
      id="lobby"
      className="sec-section flex scroll-mt-6 flex-col gap-5 rounded-xl border border-primary/40 bg-primary/5 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="sec-icon flex size-9 items-center justify-center rounded-lg">
            <HugeiconsIcon icon={UserGroupIcon} className="size-5" />
          </div>
          <div>
            <h2 className="font-heading text-lg font-semibold">Lobby</h2>
            <p className="text-sm text-muted-foreground">
              {count === 0
                ? "No one has joined yet. Share the invite link or invite friends."
                : `${count} player${count === 1 ? " is" : "s are"} in.`}
            </p>
          </div>
        </div>
        <Button size="sm" onClick={onCopyLink}>
          {copied ? "Link copied!" : "Copy invite link"}
        </Button>
      </div>

      <PartyList dungeonId={dungeonId} />

      <div className="flex flex-col gap-3 border-t border-border pt-4">
        <button
          type="button"
          aria-expanded={inviting}
          onClick={() => setInviting((open) => !open)}
          className="flex items-center justify-between gap-2 text-left text-sm font-semibold"
        >
          <span className="flex items-center gap-2">
            <HugeiconsIcon icon={Mail01Icon} className="size-4" />
            Invite friends
          </span>
          <HugeiconsIcon
            icon={ArrowDown01Icon}
            className={cn(
              "size-4 text-muted-foreground transition-transform",
              inviting && "rotate-180"
            )}
          />
        </button>
        {inviting ? (
          <DungeonInviteFriends
            user={user}
            dungeonId={dungeonId}
            dungeonName={dungeonName}
            players={players}
            bare
          />
        ) : null}
      </div>

      <div className="flex flex-col items-center gap-3 border-t border-border pt-5 text-center">
        <Button
          size="lg"
          className="px-6"
          disabled={count === 0}
          onClick={() => setPressed(true)}
        >
          Begin the Adventure
        </Button>
        {count === 0 ? (
          <p className="text-xs text-muted-foreground">
            At least one player needs to join before you can begin.
          </p>
        ) : null}
        {pressed && count > 0 ? (
          <p className="max-w-md text-xs text-muted-foreground">
            Live sessions (the map with fog of war, the voice session log and
            the dice roller) are on their way. Until then, run the game with
            everything on this page.
          </p>
        ) : null}
      </div>
    </section>
  )
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-border px-2 py-0.5 text-muted-foreground">
      {children}
    </span>
  )
}

/**
 * Dungeons made before rule systems existed have none; the master picks one
 * here, once (firestore.rules only allows setting it while it's unset).
 */
function ChooseSystem({ dungeonId }: { dungeonId: string }) {
  const [pick, setPick] = useState<SystemId | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function save() {
    if (!pick) return
    setSaving(true)
    setError(null)
    try {
      await updateDoc(doc(db, "dungeons", dungeonId), {
        system: pick,
        listed: false,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
      setSaving(false)
    }
  }

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-primary/40 bg-card p-6">
      <div>
        <h2 className="font-heading text-lg font-semibold">
          Choose a rule system
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          This dungeon was made before rule systems existed. Pick one so players
          can bring characters and you can add NPCs and creatures. It can&apos;t
          be changed afterwards.
        </p>
      </div>
      <OptionList
        options={SYSTEMS.map((s) => ({
          id: s.id,
          label: s.label,
          meta: s.engine,
          description: s.description,
        }))}
        selected={pick}
        onSelect={(next) => setPick(next as SystemId)}
      />
      {pick === "strict" ? (
        <p className="text-xs text-muted-foreground">{SRD_ATTRIBUTION}</p>
      ) : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button className="self-start" onClick={save} disabled={!pick || saving}>
        {saving ? "Saving…" : "Use this system"}
      </Button>
    </section>
  )
}
