"use client"

import { useEffect, useState } from "react"
import type { User } from "firebase/auth"
import {
  arrayUnion,
  collection,
  doc,
  onSnapshot,
  query,
  updateDoc,
  where,
} from "firebase/firestore"

import { Tag } from "@/components/form-fields"
import { Button } from "@/components/ui/button"
import type { DungeonRef } from "@/hooks/use-library"
import type { EntityKindInfo, LibraryEntity } from "@/lib/entities"
import { addEntityToDungeon, setPartyCharacter } from "@/lib/entity-actions"
import { db } from "@/lib/firebase"

/** How the user relates to a dungeon. */
export type Membership = "master" | "player" | "none"

function alertError(err: unknown) {
  window.alert(err instanceof Error ? err.message : "Something went wrong.")
}

/**
 * The button for bringing a library entity into one dungeon:
 * - characters: "Play here" / "Swap in" where the user is a player,
 *   "Join & play" on a public dungeon they aren't in yet (the DM doesn't
 *   play a character in their own dungeon);
 * - NPCs/creatures: "Add" in dungeons the user runs (only the DM can add).
 * Dungeons on another rule system get a tag instead.
 */
export function UseInDungeon({
  user,
  info,
  entity,
  dungeon,
  membership,
}: {
  user: User
  info: EntityKindInfo
  entity: LibraryEntity
  dungeon: DungeonRef
  membership: Membership
}) {
  if (dungeon.system !== entity.system) return <Tag>Other rules</Tag>
  if (info.kind === "character") {
    if (membership === "master") return <Tag>You&apos;re the DM</Tag>
    return membership === "none" ? (
      <JoinAndPlay user={user} entity={entity} dungeon={dungeon} />
    ) : (
      <PlayHere user={user} entity={entity} dungeon={dungeon} />
    )
  }
  if (membership !== "master") return <Tag>DM only</Tag>
  return <AddCopy info={info} entity={entity} dungeon={dungeon} />
}

function PlayHere({
  user,
  entity,
  dungeon,
}: {
  user: User
  entity: LibraryEntity
  dungeon: DungeonRef
}) {
  const [current, setCurrent] = useState<string | null | undefined>(undefined)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    return onSnapshot(
      doc(db, "dungeons", dungeon.id, "party", user.uid),
      (snapshot) =>
        setCurrent((snapshot.data()?.characterId as string) ?? null),
      () => setCurrent(null)
    )
  }, [dungeon.id, user.uid])

  if (current === entity.id) return <Tag>Playing</Tag>

  return (
    <Button
      size="sm"
      variant="outline"
      disabled={busy || current === undefined}
      onClick={async () => {
        if (
          current &&
          !window.confirm(
            "Swap your current character in this dungeon for this one?"
          )
        )
          return
        setBusy(true)
        try {
          await setPartyCharacter(user, entity, dungeon.id)
        } catch (err) {
          alertError(err)
        } finally {
          setBusy(false)
        }
      }}
    >
      {current ? "Swap in" : "Play here"}
    </Button>
  )
}

/** A public dungeon the user isn't in: join it, then bring the character. */
function JoinAndPlay({
  user,
  entity,
  dungeon,
}: {
  user: User
  entity: LibraryEntity
  dungeon: DungeonRef
}) {
  const [busy, setBusy] = useState(false)

  return (
    <Button
      size="sm"
      variant="outline"
      disabled={busy}
      onClick={async () => {
        setBusy(true)
        try {
          await updateDoc(doc(db, "dungeons", dungeon.id), {
            players: arrayUnion(user.uid),
          })
          await setPartyCharacter(user, entity, dungeon.id)
          // The dungeon now shows under joined dungeons, with "Playing".
        } catch (err) {
          alertError(err)
          setBusy(false)
        }
      }}
    >
      Join &amp; play
    </Button>
  )
}

function AddCopy({
  info,
  entity,
  dungeon,
}: {
  info: EntityKindInfo
  entity: LibraryEntity
  dungeon: DungeonRef
}) {
  const [copies, setCopies] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    return onSnapshot(
      query(
        collection(db, "dungeons", dungeon.id, info.collection),
        where("sourceId", "==", entity.id)
      ),
      (snapshot) => setCopies(snapshot.size),
      () => setCopies(0)
    )
  }, [dungeon.id, info.collection, entity.id])

  if (info.kind === "character") return null
  const kind = info.kind

  return (
    <div className="flex shrink-0 items-center gap-2">
      {copies ? <Tag>{copies === 1 ? "Added" : `×${copies}`}</Tag> : null}
      <Button
        size="sm"
        variant="outline"
        disabled={busy || copies === null}
        onClick={async () => {
          setBusy(true)
          try {
            await addEntityToDungeon(kind, entity, dungeon.id)
          } catch (err) {
            alertError(err)
          } finally {
            setBusy(false)
          }
        }}
      >
        {copies ? "Add another" : "Add"}
      </Button>
    </div>
  )
}
