"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import type { User } from "firebase/auth"
import { HugeiconsIcon } from "@hugeicons/react"
import { UserGroup03Icon } from "@hugeicons/core-free-icons"

import { AppPage, PageTitle } from "@/components/app-page"
import { CollectiveForm } from "@/components/collective-form"
import { Button } from "@/components/ui/button"
import { useMyCollectives, usePublicCollectives } from "@/hooks/use-collectives"
import { useProfile } from "@/hooks/use-profile"
import { createCollective, type Collective } from "@/lib/collectives"
import { publicNameFor } from "@/lib/profile"

/** Collectives dashboard: the ones you're in, and Create a collective. */
export default function CollectivesPage() {
  return (
    <AppPage back={{ href: "/friends", label: "Friends" }} accent="teal">
      {(user) => <Collectives user={user} />}
    </AppPage>
  )
}

function Collectives({ user }: { user: User }) {
  const router = useRouter()
  const { profile } = useProfile(user.uid)
  const mine = useMyCollectives(user.uid)
  const discover = usePublicCollectives(user.uid)
  const [creating, setCreating] = useState(false)

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageTitle
          icon={UserGroup03Icon}
          title="Collectives"
          description="Groups with their own page: your gaming group, your guild, your weekly table."
        />
        {!creating ? (
          <Button onClick={() => setCreating(true)}>Create a collective</Button>
        ) : null}
      </div>

      {creating ? (
        <section className="sec-section sec-top rounded-xl border border-border bg-card p-6">
          <h2 className="mb-4 font-heading text-lg font-semibold">
            New collective
          </h2>
          <CollectiveForm
            withPrivacy
            submitLabel="Create"
            onCancel={() => setCreating(false)}
            onSubmit={async (fields) => {
              const id = await createCollective(
                { uid: user.uid, name: publicNameFor(user, profile) },
                fields
              )
              router.push(`/collectives/${id}`)
            }}
          />
        </section>
      ) : null}

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold">Your collectives</h2>
        {mine?.error ? (
          <p className="text-sm text-destructive">{mine.error}</p>
        ) : null}
        {!mine ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : mine.collectives.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">
            You&apos;re not in a collective yet. Create one for your group.
          </p>
        ) : (
          <CollectiveGrid collectives={mine.collectives} uid={user.uid} />
        )}
      </section>

      <section className="flex flex-col gap-3">
        <div>
          <h2 className="text-sm font-semibold">Discover</h2>
          <p className="text-sm text-muted-foreground">
            Public collectives you can look at and join.
          </p>
        </div>
        {discover?.error ? (
          <p className="text-sm text-destructive">{discover.error}</p>
        ) : null}
        {!discover ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : discover.collectives.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No other public collectives yet.
          </p>
        ) : (
          <CollectiveGrid collectives={discover.collectives} uid={user.uid} />
        )}
      </section>
    </>
  )
}

function CollectiveGrid({
  collectives,
  uid,
}: {
  collectives: Collective[]
  uid: string
}) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {collectives.map((c) => (
        <li key={c.id}>
          <Link
            href={`/collectives/${c.id}`}
            className="sec-card sec-section sec-top accent-teal flex h-full flex-col gap-2 rounded-xl border border-border bg-card p-5"
          >
            <div className="flex items-center gap-2">
              <span className="sec-icon flex size-8 shrink-0 items-center justify-center rounded-lg">
                <HugeiconsIcon icon={UserGroup03Icon} className="size-4" />
              </span>
              <p className="font-heading font-semibold">{c.name}</p>
            </div>
            {c.description ? (
              <p className="line-clamp-2 text-sm text-muted-foreground">
                {c.description}
              </p>
            ) : null}
            <p className="text-xs text-muted-foreground">
              {c.members.length} {c.members.length === 1 ? "member" : "members"}
              {" · "}
              {c.privacy === "public" ? "Public" : "Private"}
              {c.owner === uid ? " · You own it" : ""}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  )
}
