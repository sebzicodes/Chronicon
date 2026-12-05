"use client"

import Link from "next/link"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import { Suspense, useState } from "react"
import type { User } from "firebase/auth"
import { collection, doc, serverTimestamp, setDoc } from "firebase/firestore"

import { BROWSE_ICONS } from "@/components/browse-icons"
import { AppPage, PageTitle } from "@/components/app-page"
import { Tag } from "@/components/form-fields"
import { SheetView } from "@/components/sheet-view"
import { Button, buttonVariants } from "@/components/ui/button"
import { kindFromCollection, type EntityKindInfo } from "@/lib/entities"
import { entityTemplates, type EntityTemplate } from "@/lib/entity-templates"
import { db } from "@/lib/firebase"
import { withTimeout } from "@/lib/save"
import { SYSTEMS, isSystemId, systemTag, type SystemId } from "@/lib/systems"
import { WORLDS, isWorldId, worldLabel, type WorldId } from "@/lib/worlds"
import { CONTENT_ACCENTS } from "@/lib/accents"
import { cn } from "@/lib/utils"

/**
 * Libraries → Characters / NPCs / Creatures → Templates: pick the rules and
 * world, then look through ready-made ones (lib/entity-templates.ts). Each
 * can be viewed, added as it is, or opened in the wizard to edit first
 * (nothing's added unless that's finished). `?system=&world=` keep the
 * choice.
 */
export default function TemplatesPage() {
  const { kind } = useParams<{ kind: string }>()
  const info = kindFromCollection(kind)
  return (
    <AppPage
      back={{
        href: `/libraries/${info?.collection ?? ""}`,
        label: info?.plural ?? "Libraries",
      }}
      accent={info ? CONTENT_ACCENTS[info.collection] : undefined}
    >
      {(user) =>
        info ? (
          <Suspense>
            <Templates user={user} info={info} />
          </Suspense>
        ) : (
          <p className="text-muted-foreground">There&apos;s nothing here.</p>
        )
      }
    </AppPage>
  )
}

function Templates({ user, info }: { user: User; info: EntityKindInfo }) {
  const router = useRouter()
  const params = useSearchParams()
  const systemParam = params.get("system")
  const worldParam = params.get("world")
  const system = isSystemId(systemParam) ? systemParam : null
  const world = isWorldId(worldParam) ? worldParam : null

  function choose(next: { system?: SystemId; world?: WorldId }) {
    const query = new URLSearchParams()
    const s = next.system ?? system
    const w = next.world ?? world
    if (s) query.set("system", s)
    if (w) query.set("world", w)
    router.replace(`/libraries/${info.collection}/templates?${query}`)
  }

  const templates =
    system && world ? entityTemplates(info.kind, system, world) : []

  return (
    <>
      <PageTitle
        icon={BROWSE_ICONS[info.collection]}
        title={`${info.singular} templates`}
        description={`Ready-made ${info.pluralLower} to start from. Pick the rules and world first: they decide the mechanics, names and details.`}
      />

      <section className="flex flex-col gap-2">
        <h2 className="text-sm font-semibold">1. Rules</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {SYSTEMS.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={system === s.id}
              onClick={() => choose({ system: s.id })}
              className={cn(
                "rounded-xl border p-3 text-left text-sm transition-colors",
                system === s.id
                  ? "border-primary bg-primary/10"
                  : "border-border hover:bg-muted"
              )}
            >
              <span className="font-medium">{s.label}</span>
              <span className="mt-0.5 block text-xs text-muted-foreground">
                {s.description}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-sm font-semibold">2. World</h2>
        <div className="flex flex-wrap gap-2">
          {WORLDS.map((w) => (
            <button
              key={w.id}
              type="button"
              aria-pressed={world === w.id}
              onClick={() => choose({ world: w.id })}
              className={cn(
                "rounded-full border px-3 py-1.5 text-sm",
                world === w.id
                  ? "border-primary bg-primary/10"
                  : "border-border hover:bg-muted"
              )}
            >
              {w.label}
            </button>
          ))}
        </div>
      </section>

      {!system || !world ? (
        <p className="rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">
          Pick the rules and a world to see the {info.pluralLower}.
        </p>
      ) : (
        <ul
          className={`flex flex-col gap-3 accent-${CONTENT_ACCENTS[info.collection]}`}
        >
          {templates.map((t) => (
            <TemplateCard key={t.id} user={user} info={info} template={t} />
          ))}
        </ul>
      )}
    </>
  )
}

function TemplateCard({
  user,
  info,
  template,
}: {
  user: User
  info: EntityKindInfo
  template: EntityTemplate
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function addAsIs() {
    setAdding(true)
    setError(null)
    try {
      // A private copy in the library, like one made in the wizard.
      const ref = doc(collection(db, info.collection))
      await withTimeout(
        setDoc(ref, {
          owner: user.uid,
          name: template.name,
          system: template.system,
          world: template.world,
          sheet: template.sheet,
          details: template.details,
          visibility: "private",
          rating: "general",
          createdAt: serverTimestamp(),
        })
      )
      router.push(`/libraries/${info.collection}?created=${ref.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't add it.")
      setAdding(false)
    }
  }

  return (
    <li className="sec-section sec-top flex flex-col gap-3 rounded-xl border border-border bg-card p-4 text-card-foreground">
      <div className="min-w-0">
        <p className="font-medium break-words">{template.name}</p>
        <p className="text-sm text-muted-foreground">{template.summary}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <Tag>{systemTag(template.system)}</Tag>
          <Tag>{worldLabel(template.world)}</Tag>
        </div>
      </div>
      {open ? (
        <div className="rounded-lg border border-border p-4">
          <SheetView
            kind={info.kind}
            system={template.system}
            sheet={template.sheet}
            world={template.world}
            details={template.details}
          />
        </div>
      ) : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "Hide" : "View"}
        </Button>
        <Link
          href={`/libraries/${info.collection}/new?system=${template.system}&world=${template.world}&template=${template.id}`}
          className={buttonVariants({ size: "sm", variant: "outline" })}
        >
          Edit, then add
        </Link>
        <Button
          type="button"
          size="sm"
          className="ml-auto"
          disabled={adding}
          onClick={addAsIs}
        >
          {adding ? "Adding…" : "Add as is"}
        </Button>
      </div>
    </li>
  )
}
