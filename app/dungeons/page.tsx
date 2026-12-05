"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useRef, useState, type FormEvent } from "react"
import { collection, doc } from "firebase/firestore"
import type { User } from "firebase/auth"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Add01Icon,
  ArrowRight01Icon,
  Castle01Icon,
  DiceIcon,
  Globe02Icon,
  Layout01Icon,
  Link01Icon,
  MaskTheaterIcon,
  MonsterIcon,
  PackageIcon,
  Route01Icon,
  Scroll01Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons"

import { AppPage, PageTitle } from "@/components/app-page"
import { Tag } from "@/components/form-fields"
import { Button, buttonVariants } from "@/components/ui/button"
import { UseInDungeon, type Membership } from "@/components/use-in-dungeon"
import {
  useDungeonRefs,
  useOwnedEntity,
  type DungeonRef,
  type OwnedEntity,
} from "@/hooks/use-library"
import {
  templateItems,
  templatesFor,
  type DungeonTemplate,
} from "@/lib/dungeon-templates"
import { createDungeonFromTemplate } from "@/lib/create-from-template"
import { clearOldDrafts, findDraft } from "@/lib/dungeon-draft"
import { db } from "@/lib/firebase"
import {
  isSystemId,
  SRD_ATTRIBUTION,
  SYSTEMS,
  systemTag,
  type SystemId,
} from "@/lib/systems"
import { accentClass, type Accent } from "@/lib/accents"
import { cn } from "@/lib/utils"
import { worldLabel } from "@/lib/worlds"

const inputClass =
  "h-9 w-full min-w-0 rounded-md border border-border bg-background px-3 text-base outline-none md:text-sm focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

/**
 * Accepts a full invite link (".../dungeons/{id}/join"), a dungeon link, or a
 * bare dungeon id, and returns the id.
 */
function dungeonIdFrom(input: string) {
  const trimmed = input.trim()
  const match = trimmed.match(/dungeons\/([^/?#\s]+)/)
  if (match) return match[1]
  return /^[A-Za-z0-9_-]+$/.test(trimmed) ? trimmed : null
}

/**
 * The Dungeons dashboard. With `?use={collection}/{id}` (Play / Use on a
 * library entry) it's also a picker: every list gets a per-dungeon button to
 * bring that character, NPC or creature in, and Create makes a dungeon that
 * already has it.
 */
export default function DungeonsPage() {
  return (
    <AppPage back={{ href: "/dashboard", label: "Dashboard" }} accent="ember">
      {(user) => (
        <Suspense>
          <DungeonsDashboard user={user} />
        </Suspense>
      )}
    </AppPage>
  )
}

function DungeonsDashboard({ user }: { user: User }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const useParam = searchParams.get("use")
  const using = useOwnedEntity(user.uid, useParam)
  // Which rule system's templates are open (`?templates=`), kept in the URL
  // so coming back from the wizard reopens the same list. While picking a
  // dungeon for an entity, only its system's templates can be used.
  const templatesParam = searchParams.get("templates")
  const templateMode: SystemId | null = !isSystemId(templatesParam)
    ? null
    : using
      ? using.entity.system
      : templatesParam

  function showTemplates(mode: SystemId | null) {
    const params = new URLSearchParams(searchParams.toString())
    if (mode) params.set("templates", mode)
    else params.delete("templates")
    const query = params.toString()
    router.replace(query ? `/dungeons?${query}` : "/dungeons", {
      scroll: false,
    })
  }
  const mastered = useDungeonRefs(user.uid, "master")
  const joined = useDungeonRefs(user.uid, "player")
  const publicDungeons = useDungeonRefs(user.uid, "public")
  const [invite, setInvite] = useState("")

  // Template previews nobody edited or joined are cleaned up after a day.
  useEffect(() => {
    clearOldDrafts(user.uid).catch(() => {})
  }, [user.uid])
  const [inviteError, setInviteError] = useState<string | null>(null)

  // Public ones the user already runs or plays in show in those lists.
  const mine = new Set([
    ...(mastered?.items ?? []).map((d) => d.id),
    ...(joined?.items ?? []).map((d) => d.id),
  ])
  const others = publicDungeons && {
    ...publicDungeons,
    items: publicDungeons.items.filter((d) => !mine.has(d.id)),
  }

  function onJoin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const id = dungeonIdFrom(invite)
    if (!id) {
      setInviteError("That doesn't look like an invite link.")
      return
    }
    router.push(`/dungeons/${id}/join`)
  }

  const createHref = using
    ? `/dungeons/new?with=${using.info.collection}/${using.entity.id}`
    : "/dungeons/new"

  return (
    <>
      <PageTitle
        icon={Castle01Icon}
        title="Dungeons"
        description="Build worlds as a DM, or join one as a player."
      />

      {using ? <UsingBanner using={using} /> : null}
      {useParam && using === null ? (
        <p className="text-sm text-destructive">
          That character, NPC or creature couldn&apos;t be found.
        </p>
      ) : null}

      <section
        className={cn(
          "grid gap-4",
          templateMode ? "md:grid-cols-2" : "md:grid-cols-3"
        )}
      >
        <div className="sec-section sec-top accent-ember flex flex-col rounded-xl border border-border bg-card p-5 text-card-foreground">
          <ActionHeading icon={Add01Icon} title="Create" />
          <p className="mt-1 flex-1 text-sm text-muted-foreground">
            {using
              ? `Forge a new dungeon with ${using.entity.name} already in it.`
              : "Forge a new dungeon and run it as its DM."}
          </p>
          <Button
            className="mt-4 self-start"
            onClick={() => router.push(createHref)}
          >
            {using
              ? `Create a dungeon for ${using.entity.name}`
              : "Create dungeon"}
          </Button>
        </div>

        <form
          onSubmit={onJoin}
          className="sec-section sec-top accent-teal flex flex-col rounded-xl border border-border bg-card p-5 text-card-foreground"
        >
          <ActionHeading icon={Link01Icon} title="Join" />
          <label
            htmlFor="invite"
            className="mt-1 text-sm text-muted-foreground"
          >
            Paste an invite link from your DM.
          </label>
          <div className="mt-4 flex gap-2">
            <input
              id="invite"
              value={invite}
              onChange={(event) => {
                setInvite(event.target.value)
                setInviteError(null)
              }}
              placeholder="https://…/dungeons/…/join"
              className={inputClass}
            />
            <Button type="submit" variant="outline" disabled={!invite.trim()}>
              Join
            </Button>
          </div>
          {inviteError ? (
            <p className="mt-2 text-xs text-destructive">{inviteError}</p>
          ) : null}
        </form>

        <TemplatesCard
          user={user}
          mode={templateMode}
          onMode={showTemplates}
          using={using}
        />
      </section>

      <section className="grid gap-5 md:grid-cols-2">
        <DungeonList
          title="Your dungeons"
          audience="DM"
          state={mastered}
          membership="master"
          user={user}
          using={using}
          empty="No dungeons yet. Every legend needs a world to live in."
        />
        <DungeonList
          title="Joined dungeons"
          accent="indigo"
          audience="Player · friends and invite links"
          state={joined}
          membership="player"
          user={user}
          using={using}
          empty="You haven't joined a dungeon yet. Ask your DM for an invite link."
        />
      </section>

      <DungeonList
        title="Public dungeons"
        accent="gold"
        audience="Open to everyone"
        state={others}
        membership="none"
        user={user}
        using={using}
        empty="No public dungeons yet. Set one of yours to Public to list it here."
      />
      <Link
        href="/browse/dungeons"
        className={buttonVariants({
          variant: "outline",
          className: "-mt-4 self-start",
        })}
      >
        Browse public dungeons by world and rules
      </Link>
    </>
  )
}

/**
 * Ready-made dungeons (lib/dungeon-templates.ts). Starts as two buttons,
 * Strict and Creative; picking one widens the card into a list of that
 * system's template for every world type, with the buttons kept on top to
 * switch between them.
 */
function TemplatesCard({
  user,
  mode,
  onMode,
  using,
}: {
  user: User
  mode: SystemId | null
  onMode: (mode: SystemId | null) => void
  using: OwnedEntity | null | undefined
}) {
  const router = useRouter()
  const [creating, setCreating] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  // Dungeon id reserved per template on the first tap, reused by retries.
  const reserved = useRef<Record<string, string>>({})

  async function create(template: DungeonTemplate) {
    if (creating) return
    setCreating(template.id)
    setError(null)
    try {
      // Picking the same template again reopens the unsaved preview.
      const existing = using ? null : await findDraft(user.uid, template.id)
      if (existing) {
        router.push(`/dungeons/${existing}`)
        return
      }
      reserved.current[template.id] ??= doc(collection(db, "dungeons")).id
      const id = await createDungeonFromTemplate(
        user,
        template,
        reserved.current[template.id],
        using ?? undefined
      )
      router.push(`/dungeons/${id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
      setCreating(null)
    }
  }

  return (
    <div
      className={cn(
        "sec-section sec-top accent-arcane flex flex-col rounded-xl border border-border bg-card p-5 text-card-foreground",
        mode && "md:col-span-2 md:p-6"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <ActionHeading icon={Layout01Icon} title="Templates" />
        {mode ? (
          <Button variant="ghost" size="sm" onClick={() => onMode(null)}>
            Hide
          </Button>
        ) : null}
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        {mode
          ? "Ready-to-play dungeons for every world type, with story, items, NPCs, creatures, lore and backstories. Pick one to preview it; it's saved to Your dungeons once you edit something or a player joins."
          : "Start from a ready-made world instead of a blank page."}
      </p>
      <div
        role="group"
        aria-label="Rule system"
        className={cn("mt-4 flex gap-2", !mode && "flex-1 items-end")}
      >
        {SYSTEMS.map((system) => {
          const locked = !!using && using.entity.system !== system.id
          return (
            <Button
              key={system.id}
              variant={mode === system.id ? "default" : "outline"}
              aria-pressed={mode === system.id}
              disabled={locked}
              title={
                locked
                  ? `${using!.entity.name} uses a different rule system`
                  : undefined
              }
              onClick={() => onMode(system.id)}
              className={cn(!mode && "flex-1")}
            >
              {system.label}
              <span className="text-xs opacity-70">{system.engine}</span>
            </Button>
          )
        })}
      </div>

      {mode ? (
        <>
          {error ? (
            <p className="mt-4 text-sm text-destructive">{error}</p>
          ) : null}
          <ul className="mt-5 grid gap-2 md:grid-cols-2">
            {templatesFor(mode).map((template) => (
              <li key={template.id}>
                <button
                  type="button"
                  onClick={() => create(template)}
                  disabled={!!creating}
                  className="group flex h-full w-full items-center justify-between gap-3 rounded-lg border border-border px-4 py-3 text-left text-sm transition-colors hover:bg-muted disabled:opacity-60"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">{template.name}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {creating === template.id
                        ? "Setting up your dungeon…"
                        : template.tagline}
                    </p>
                    <TemplateStats template={template} />
                  </div>
                  <HugeiconsIcon
                    icon={ArrowRight01Icon}
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                  />
                </button>
              </li>
            ))}
          </ul>
          {mode === "strict" ? (
            <p className="mt-4 text-xs text-muted-foreground">
              {SRD_ATTRIBUTION}
            </p>
          ) : null}
        </>
      ) : null}
    </div>
  )
}

/** World type and what's inside, under a template's name. */
function TemplateStats({ template }: { template: DungeonTemplate }) {
  const count = (n: number, one: string, many: string) =>
    `${n} ${n === 1 ? one : many}`
  const stats = [
    { icon: Globe02Icon, text: worldLabel(template.world) },
    {
      icon: MaskTheaterIcon,
      text: count(template.npcs.length, "NPC", "NPCs"),
    },
    {
      icon: MonsterIcon,
      text: count(template.creatures.length, "creature", "creatures"),
    },
    {
      icon: PackageIcon,
      text: count(templateItems(template).length, "item", "items"),
    },
    {
      icon: Scroll01Icon,
      text: count(
        template.lore.length + template.backstories.length,
        "lore entry",
        "lore entries"
      ),
    },
  ]
  return (
    <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
      {stats.map((stat) => (
        <li key={stat.text} className="flex items-center gap-1">
          <HugeiconsIcon icon={stat.icon} className="size-3.5 shrink-0" />
          {stat.text}
        </li>
      ))}
    </ul>
  )
}

/** "Choosing a dungeon for …" with a way out of picking mode. */
function UsingBanner({ using }: { using: OwnedEntity }) {
  const { info, entity } = using
  return (
    <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/60 bg-primary/5 p-4">
      <div className="min-w-0">
        <p className="text-sm text-muted-foreground">
          {info.kind === "character"
            ? "Choose a dungeon to play"
            : `Choose a dungeon for your ${info.singularLower}`}
        </p>
        <p className="truncate font-heading text-lg font-semibold">
          {entity.name}
        </p>
        <div className="mt-1 flex flex-wrap gap-1.5">
          <Tag>{systemTag(entity.system)}</Tag>
          {entity.world ? <Tag>{worldLabel(entity.world)}</Tag> : null}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {info.kind === "character"
            ? "Only dungeons with the same rule system can take this character."
            : `Only dungeons you run with the same rule system can take this ${info.singularLower}.`}
        </p>
      </div>
      <Link
        href="/dungeons"
        className={buttonVariants({ variant: "ghost", size: "sm" })}
      >
        Done
      </Link>
    </section>
  )
}

function ActionHeading({
  icon,
  title,
}: {
  icon: typeof Add01Icon
  title: string
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="sec-icon flex size-9 items-center justify-center rounded-lg">
        <HugeiconsIcon icon={icon} className="size-5" />
      </div>
      <h2 className="font-heading text-base font-semibold">{title}</h2>
    </div>
  )
}

function DungeonList({
  title,
  audience,
  state,
  membership,
  user,
  using,
  empty,
  accent,
}: {
  title: string
  audience: string
  /** Section color (lib/accents.ts); brand orange when omitted. */
  accent?: Accent
  state: { items: DungeonRef[]; error: string | null } | null
  membership: Membership
  user: User
  using: OwnedEntity | null | undefined
  empty: string
}) {
  // While picking, dungeons that can take the entity come first (same
  // world before other worlds).
  const dungeons = using
    ? [...(state?.items ?? [])].sort((a, b) => fit(b, using) - fit(a, using))
    : (state?.items ?? [])

  return (
    <div
      className={cn(
        "sec-section sec-top flex flex-col rounded-xl border border-border bg-card p-6 text-card-foreground",
        accentClass(accent)
      )}
    >
      <div>
        <h2 className="font-heading text-base font-semibold">{title}</h2>
        <p className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
          {audience}
        </p>
      </div>
      <div className="mt-5 flex flex-1 flex-col">
        {state?.error ? (
          <p className="text-sm text-destructive">{state.error}</p>
        ) : !state ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : dungeons.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {dungeons.map((dungeon) =>
              using ? (
                <li
                  key={dungeon.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border px-4 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/dungeons/${dungeon.id}`}
                      className="block truncate font-medium hover:underline"
                    >
                      {dungeon.name}
                    </Link>
                    <DungeonStats dungeon={dungeon} />
                  </div>
                  <UseInDungeon
                    user={user}
                    info={using.info}
                    entity={using.entity}
                    dungeon={dungeon}
                    membership={membership}
                  />
                </li>
              ) : (
                <li key={dungeon.id}>
                  <Link
                    href={`/dungeons/${dungeon.id}`}
                    className="group flex items-center justify-between gap-3 rounded-lg border border-border px-4 py-3 text-sm transition-colors hover:bg-muted"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{dungeon.name}</p>
                      <DungeonStats dungeon={dungeon} />
                    </div>
                    <HugeiconsIcon
                      icon={ArrowRight01Icon}
                      className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                    />
                  </Link>
                </li>
              )
            )}
          </ul>
        ) : (
          <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
            {empty}
          </div>
        )}
      </div>
    </div>
  )
}

/** Players, story arcs and rule system under a dungeon's name. */
function DungeonStats({ dungeon }: { dungeon: DungeonRef }) {
  const stats = [
    {
      icon: UserGroupIcon,
      text: `${dungeon.players} ${dungeon.players === 1 ? "player" : "players"}`,
    },
    {
      icon: Route01Icon,
      text: `${dungeon.arcs} ${dungeon.arcs === 1 ? "arc" : "arcs"}`,
    },
    {
      icon: DiceIcon,
      text: systemTag(dungeon.system) ?? "No rule system",
    },
  ]
  return (
    <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
      {stats.map((stat) => (
        <li key={stat.text} className="flex items-center gap-1">
          <HugeiconsIcon icon={stat.icon} className="size-3.5 shrink-0" />
          {stat.text}
        </li>
      ))}
    </ul>
  )
}

/** 2 = same system and world, 1 = same system, 0 = can't take it. */
function fit(dungeon: DungeonRef, { entity }: OwnedEntity) {
  if (dungeon.system !== entity.system) return 0
  return dungeon.world === entity.world ? 2 : 1
}
