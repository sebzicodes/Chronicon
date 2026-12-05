"use client"

import { useParams, useRouter } from "next/navigation"
import { useState } from "react"
import type { User } from "firebase/auth"
import { HugeiconsIcon } from "@hugeicons/react"
import { UserGroup03Icon } from "@hugeicons/core-free-icons"

import { AppPage } from "@/components/app-page"
import { CollectiveDungeons } from "@/components/collective-dungeons"
import { CollectiveFeed } from "@/components/collective-feed"
import { CollectiveForm } from "@/components/collective-form"
import { CollectiveParty, JoinCollective } from "@/components/collective-party"
import { ReportButton } from "@/components/report-button"
import { ListedStatus } from "@/components/visibility"
import { Button } from "@/components/ui/button"
import { useCollective } from "@/hooks/use-collectives"
import { useProfile } from "@/hooks/use-profile"
import { publicNameFor } from "@/lib/profile"
import { OptionList } from "@/components/form-fields"
import {
  COLLECTIVE_PRIVACY,
  deleteCollective,
  setCollectivePrivacy,
  updateCollective,
  type Collective,
  type CollectivePrivacy,
} from "@/lib/collectives"

/**
 * A collective's page: name, description and (for the owner) edit and
 * delete. Later sections (party, feed, dungeons) build on this.
 */
export default function CollectivePage() {
  return (
    <AppPage
      back={{ href: "/collectives", label: "Collectives" }}
      accent="teal"
    >
      {(user) => <CollectiveView user={user} />}
    </AppPage>
  )
}

function CollectiveView({ user }: { user: User }) {
  const { id } = useParams<{ id: string }>()
  const state = useCollective(id)

  if (!state) return <p className="text-sm text-muted-foreground">Loading…</p>
  if (!state.collective)
    return (
      <p className="text-sm text-muted-foreground">
        This collective is private, or it doesn&apos;t exist.
      </p>
    )
  return <Page user={user} collective={state.collective} />
}

function Page({ user, collective }: { user: User; collective: Collective }) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const isOwner = collective.owner === user.uid
  const isMember = collective.members.includes(user.uid)
  const { profile } = useProfile(user.uid)
  const me = { uid: user.uid, name: publicNameFor(user, profile) }

  return (
    <>
      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <div className="sec-group sec-icon accent-teal flex size-12 items-center justify-center rounded-xl">
            <HugeiconsIcon icon={UserGroup03Icon} className="size-6" />
          </div>
          <div className="min-w-0">
            <h1 className="font-heading text-3xl font-semibold tracking-tight break-words">
              {collective.name}
            </h1>
            <p className="text-sm text-muted-foreground">
              {collective.privacy === "public" ? "Public" : "Private"} ·{" "}
              {collective.members.length}{" "}
              {collective.members.length === 1 ? "member" : "members"}
            </p>
          </div>
        </div>
        {!editing && collective.description ? (
          <p className="whitespace-pre-wrap">{collective.description}</p>
        ) : null}
        {!isMember ? <JoinCollective me={me} collective={collective} /> : null}
        {!isOwner ? (
          <ReportButton
            kind="content"
            path={`collectives/${collective.id}`}
            label="Report this collective"
          />
        ) : null}
      </section>

      <CollectiveFeed me={me} collective={collective} />

      <CollectiveParty user={user} me={me} collective={collective} />

      <CollectiveDungeons user={user} me={me} collective={collective} />

      {editing ? (
        <section className="sec-section sec-top rounded-xl border border-border bg-card p-6">
          <CollectiveForm
            initial={collective}
            submitLabel="Save"
            onCancel={() => setEditing(false)}
            onSubmit={async (fields) => {
              await updateCollective(collective.id, fields)
              setEditing(false)
            }}
          />
        </section>
      ) : isOwner ? (
        <>
          <section className="sec-section sec-top flex flex-col gap-3 rounded-xl border border-border bg-card p-6">
            <h2 className="text-sm font-semibold">Privacy</h2>
            <OptionList
              options={COLLECTIVE_PRIVACY}
              selected={collective.privacy}
              onSelect={(id) =>
                setCollectivePrivacy(collective.id, id as CollectivePrivacy)
              }
            />
            <ListedStatus
              docPath={`collectives/${collective.id}`}
              visibility={collective.privacy}
            />
          </section>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setEditing(true)}>
              Edit
            </Button>
            <Button
              variant="ghost"
              className="text-destructive"
              onClick={async () => {
                if (
                  !window.confirm(
                    `Delete ${collective.name}? This can't be undone.`
                  )
                )
                  return
                await deleteCollective(collective.id)
                router.replace("/collectives")
              }}
            >
              Delete collective
            </Button>
          </div>
        </>
      ) : null}
    </>
  )
}
