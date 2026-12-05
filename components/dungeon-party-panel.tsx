"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import type { User } from "firebase/auth"
import { collection, deleteDoc, doc, onSnapshot } from "firebase/firestore"

import { PersonName } from "@/components/person"
import { selectClass } from "@/components/form-fields"
import { PortraitThumb } from "@/components/portrait"
import { SheetView } from "@/components/sheet-view"
import { Button, buttonVariants } from "@/components/ui/button"
import { useLibrary } from "@/hooks/use-library"
import { readDetails, sheetSummary, type Sheet } from "@/lib/entities"
import { setPartyCharacter } from "@/lib/entity-actions"
import { db } from "@/lib/firebase"
import { sheetPortrait } from "@/lib/portrait"
import { isSystemId, systemById, type SystemId } from "@/lib/systems"
import { byWorldFit, isWorldId, type WorldId } from "@/lib/worlds"

type PartyMember = {
  uid: string
  characterId: string
  name: string
  system: SystemId
  sheet: Sheet
  world: WorldId | undefined
  details: Record<string, string>
  playerName: string
}

function toMember(uid: string, data: Record<string, unknown> | undefined) {
  if (!data || !isSystemId(data.system)) return null
  return {
    uid,
    characterId: String(data.characterId ?? ""),
    name: String(data.name ?? ""),
    system: data.system,
    sheet: data.sheet as Sheet,
    world: isWorldId(data.world) ? data.world : undefined,
    details: readDetails(data.details),
    playerName: String(data.playerName ?? ""),
  } satisfies PartyMember
}

/** The DM's view: every player's character (`dungeons/{id}/party`). */
export function PartyList({ dungeonId }: { dungeonId: string }) {
  const [members, setMembers] = useState<PartyMember[] | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    return onSnapshot(
      collection(db, "dungeons", dungeonId, "party"),
      (snapshot) =>
        setMembers(
          snapshot.docs
            .map((d) => toMember(d.id, d.data()))
            .filter((m): m is PartyMember => m !== null)
        ),
      (err) => setError(err.message)
    )
  }, [dungeonId])

  if (error) return <p className="text-sm text-destructive">{error}</p>
  if (!members || members.length === 0) return null

  return (
    <ul className="slot-list">
      {members.map((m) => (
        <li key={m.uid} className="flex flex-col gap-3 py-3">
          <button
            type="button"
            aria-expanded={open === m.uid}
            onClick={() => setOpen(open === m.uid ? null : m.uid)}
            className="flex items-center gap-3 text-left"
          >
            <PortraitThumb
              portrait={sheetPortrait(m.sheet)}
              className="size-12"
              label={`Portrait of ${m.name}`}
            />
            <div className="min-w-0">
              <p className="font-medium">
                {m.name}{" "}
                <span className="text-sm font-normal text-muted-foreground">
                  played by <PersonName uid={m.uid} fallback={m.playerName} />
                </span>
              </p>
              <p className="text-sm text-muted-foreground">
                {sheetSummary("character", m.system, m.sheet, m.world)}
              </p>
            </div>
          </button>
          {open === m.uid ? (
            <div className="rounded-lg border border-border p-4">
              <SheetView
                kind="character"
                system={m.system}
                sheet={m.sheet}
                world={m.world}
                details={m.details}
              />
            </div>
          ) : null}
        </li>
      ))}
    </ul>
  )
}

/**
 * A player's view: pick which of their characters they're playing here.
 * Only characters built on the dungeon's rule system are offered.
 */
export function YourCharacter({
  user,
  dungeonId,
  system,
  world,
  bare = false,
}: {
  user: User
  dungeonId: string
  system: SystemId | undefined
  /** The dungeon's world type: same-world characters are listed first. */
  world: WorldId | undefined
  /** Inside the lobby's accordion: no card, no title (the header has it). */
  bare?: boolean
}) {
  const [member, setMember] = useState<PartyMember | null | undefined>(
    undefined
  )
  const library = useLibrary(user.uid, "characters")
  const compatible = library?.items.filter((c) => c.system === system) ?? []
  const [pick, setPick] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showSheet, setShowSheet] = useState(false)

  useEffect(() => {
    return onSnapshot(
      doc(db, "dungeons", dungeonId, "party", user.uid),
      (snapshot) => setMember(toMember(snapshot.id, snapshot.data())),
      (err) => {
        setError(err.message)
        setMember(null)
      }
    )
  }, [dungeonId, user.uid])

  async function play() {
    const character = compatible.find((c) => c.id === pick)
    if (!character) return
    setBusy(true)
    setError(null)
    try {
      await setPartyCharacter(user, character, dungeonId)
      setPick("")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
    } finally {
      setBusy(false)
    }
  }

  async function leave() {
    if (!window.confirm("Stop playing this character here?")) return
    try {
      await deleteDoc(doc(db, "dungeons", dungeonId, "party", user.uid))
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
    }
  }

  const systemLabel = systemById(system)?.label

  return (
    <section
      className={
        bare
          ? "flex flex-col gap-4"
          : "flex flex-col gap-4 rounded-xl border border-border bg-card p-6"
      }
    >
      {bare ? null : (
        <h2 className="font-heading text-lg font-semibold">Your character</h2>
      )}

      {!system ? (
        <p className="text-sm text-muted-foreground">
          The DM hasn&apos;t picked a rule system for this dungeon yet.
        </p>
      ) : member === undefined ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : member ? (
        <div className="flex flex-col gap-3">
          <div className="flex items-start justify-between gap-4">
            <button
              type="button"
              aria-expanded={showSheet}
              onClick={() => setShowSheet(!showSheet)}
              className="flex items-center gap-3 text-left"
            >
              <PortraitThumb
                portrait={sheetPortrait(member.sheet)}
                className="size-12"
                label={`Portrait of ${member.name}`}
              />
              <div className="min-w-0">
                <p className="font-medium">{member.name}</p>
                <p className="text-sm text-muted-foreground">
                  {sheetSummary(
                    "character",
                    member.system,
                    member.sheet,
                    member.world
                  )}
                </p>
              </div>
            </button>
            <Button variant="ghost" size="sm" onClick={leave}>
              Remove
            </Button>
          </div>
          {showSheet ? (
            <div className="rounded-lg border border-border p-4">
              <SheetView
                kind="character"
                system={member.system}
                sheet={member.sheet}
                world={member.world}
                details={member.details}
              />
            </div>
          ) : null}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          You haven&apos;t brought a character yet. This dungeon runs{" "}
          {systemLabel} rules, so only {systemLabel} characters can join.
        </p>
      )}

      {system && library ? (
        <div className="flex flex-col gap-2">
          {compatible.length > 0 ? (
            <div className="flex gap-2">
              <select
                aria-label="Choose a character"
                value={pick}
                onChange={(e) => setPick(e.target.value)}
                className={selectClass}
              >
                <option value="">
                  {member ? "Swap for…" : "Choose a character…"}
                </option>
                {byWorldFit(
                  compatible.filter((c) => c.id !== member?.characterId),
                  world
                ).map(({ item: c, label }) => (
                  <option key={c.id} value={c.id}>
                    {label}
                  </option>
                ))}
              </select>
              <Button onClick={play} disabled={!pick || busy}>
                Play
              </Button>
            </div>
          ) : null}
          <Link
            href={`/libraries/characters/new?system=${system}&dungeon=${dungeonId}`}
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className: "self-start",
            })}
          >
            Create a {systemLabel} character
          </Link>
        </div>
      ) : null}

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </section>
  )
}
