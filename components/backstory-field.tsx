"use client"

import { useState } from "react"

import { Field, inputClass, textareaClass } from "@/components/form-fields"
import { PersonName } from "@/components/person"
import { Button } from "@/components/ui/button"
import type { StepContext } from "@/components/entity-builders/types"
import { useLibraryLore } from "@/hooks/use-library-lore"
import { usePublicListing } from "@/hooks/use-public-listing"
import { publicCategory } from "@/lib/public-listings"
import { cn } from "@/lib/utils"

type Source = "backstories" | "lore" | "yours"

/** A lore entry or backstory that can be dropped into the text box. */
type Pick = {
  id: string
  kind: "lore" | "backstory"
  title: string
  text: string
  owner: string
}

/**
 * A character's backstory: free text, plus "Use lore or a backstory" to
 * start from anything people have made public (or your own Lore and
 * Backstories libraries). Picking one opens it in an editor first, with
 * "Replace … with {character name}", then adds it to (or replaces) the box,
 * where it can still be edited freely.
 */
export function BackstoryField({
  id,
  value,
  onChange,
  context,
}: {
  id: string
  value: string
  onChange: (value: string) => void
  context: StepContext
}) {
  const [picking, setPicking] = useState(false)

  return (
    <Field label="Backstory" htmlFor={id}>
      <p className="text-xs text-muted-foreground">
        Optional. Write your own, or start from lore other players have shared
        and make it yours.
      </p>
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(textareaClass, "min-h-32")}
      />
      {picking ? (
        <LorePicker
          context={context}
          hasText={value.trim() !== ""}
          onInsert={(text, mode) => {
            onChange(
              mode === "replace" || !value.trim()
                ? text
                : `${value.trimEnd()}\n\n${text}`
            )
            setPicking(false)
          }}
          onClose={() => setPicking(false)}
        />
      ) : (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-2 self-start"
          onClick={() => setPicking(true)}
        >
          Use lore or a backstory
        </Button>
      )}
    </Field>
  )
}

function LorePicker({
  context,
  hasText,
  onInsert,
  onClose,
}: {
  context: StepContext
  hasText: boolean
  onInsert: (text: string, mode: "add" | "replace") => void
  onClose: () => void
}) {
  const [source, setSource] = useState<Source>("backstories")
  const [search, setSearch] = useState("")
  const [chosen, setChosen] = useState<Pick | null>(null)

  const publicBackstories = usePublicListing(publicCategory("backstories")!)
  const publicLore = usePublicListing(publicCategory("lore")!)
  const myBackstories = useLibraryLore(context.uid, "backstory")
  const myLore = useLibraryLore(context.uid, "lore")

  if (chosen) {
    return (
      <FitToCharacter
        key={chosen.id}
        pick={chosen}
        context={context}
        hasText={hasText}
        onInsert={onInsert}
        onBack={() => setChosen(null)}
      />
    )
  }

  const toPick =
    (kind: Pick["kind"]) =>
    (e: { id: string; name: string; text?: string; owner: string }): Pick => ({
      id: e.id,
      kind,
      title: e.name,
      text: e.text ?? "",
      owner: e.owner,
    })
  const fromLibrary = (e: {
    id: string
    kind: string
    title: string
    body: string
    owner: string
  }): Pick => ({
    id: e.id,
    kind: e.kind === "lore" ? "lore" : "backstory",
    title: e.title,
    text: e.body,
    owner: e.owner,
  })

  const loaded =
    source === "backstories"
      ? publicBackstories && {
          error: publicBackstories.error,
          picks: publicBackstories.entries.map(toPick("backstory")),
        }
      : source === "lore"
        ? publicLore && {
            error: publicLore.error,
            picks: publicLore.entries.map(toPick("lore")),
          }
        : myBackstories &&
          myLore && {
            error: myBackstories.error ?? myLore.error,
            picks: [...myBackstories.entries, ...myLore.entries].map(
              fromLibrary
            ),
          }

  const needle = search.trim().toLowerCase()
  const shown =
    loaded?.picks.filter(
      (p) =>
        p.text &&
        (!needle ||
          p.title.toLowerCase().includes(needle) ||
          p.text.toLowerCase().includes(needle))
    ) ?? []

  return (
    <div className="mt-2 flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold">Use lore or a backstory</p>
        <Button type="button" variant="ghost" size="sm" onClick={onClose}>
          Close
        </Button>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Source">
        {(
          [
            ["backstories", "Public backstories"],
            ["lore", "Public lore"],
            ["yours", "Your library"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={source === id}
            onClick={() => setSource(id)}
            className={cn(
              "rounded-full border px-3 py-1 text-sm",
              source === id
                ? "border-primary bg-primary/10"
                : "border-border hover:bg-muted"
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search"
        aria-label="Search lore and backstories"
        className={inputClass}
      />
      {!loaded ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : loaded.error ? (
        <p className="text-sm text-destructive">{loaded.error}</p>
      ) : shown.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {loaded.picks.length === 0
            ? source === "yours"
              ? "Your Lore and Backstories libraries are empty."
              : "Nothing public here yet."
            : "Nothing matches that search."}
        </p>
      ) : (
        <ul className="flex max-h-96 flex-col gap-2 overflow-y-auto">
          {shown.map((p) => (
            <li key={`${p.kind}-${p.id}`}>
              <button
                type="button"
                onClick={() => setChosen(p)}
                className="w-full rounded-lg border border-border p-3 text-left hover:bg-muted/50"
              >
                <p className="truncate text-sm font-medium">{p.title}</p>
                <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">
                  {p.text}
                </p>
                {source !== "yours" ? (
                  <p className="mt-1 text-xs text-muted-foreground">
                    <PersonName uid={p.owner} fallback="Someone" />
                  </p>
                ) : null}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** Counts exact (case-sensitive) matches. */
function countOf(text: string, find: string) {
  return find ? text.split(find).length - 1 : 0
}

/**
 * The chosen text in an editor before it goes in: swap a name in it for
 * the character's (a backstory's title is usually who it's about, so that's
 * the default), and edit anything else.
 */
function FitToCharacter({
  pick,
  context,
  hasText,
  onInsert,
  onBack,
}: {
  pick: Pick
  context: StepContext
  hasText: boolean
  onInsert: (text: string, mode: "add" | "replace") => void
  onBack: () => void
}) {
  const [text, setText] = useState(pick.text)
  const [find, setFind] = useState(
    pick.kind === "backstory" && pick.text.includes(pick.title)
      ? pick.title
      : ""
  )
  const [replace, setReplace] = useState(context.name)
  const matches = countOf(text, find)

  return (
    <div className="mt-2 flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-semibold">Make it fit your character</p>
          <p className="truncate text-xs text-muted-foreground">
            From “{pick.title}”
          </p>
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={onBack}>
          Back
        </Button>
      </div>

      <div className="flex flex-col gap-2 rounded-lg bg-muted/50 p-3">
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-xs text-muted-foreground">
            Replace
            <input
              value={find}
              onChange={(e) => setFind(e.target.value)}
              placeholder="A name in the text"
              className={inputClass}
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-muted-foreground">
            With
            <input
              value={replace}
              onChange={(e) => setReplace(e.target.value)}
              placeholder="Your character's name"
              className={inputClass}
            />
          </label>
        </div>
        <div className="flex items-center gap-3">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={matches === 0 || find === replace}
            onClick={() => {
              setText(text.split(find).join(replace))
              setFind(replace)
            }}
          >
            Replace all
          </Button>
          <span className="text-xs text-muted-foreground">
            {find
              ? `${matches} ${matches === 1 ? "match" : "matches"}`
              : "Type a name from the text to swap it out."}
          </span>
        </div>
      </div>

      <textarea
        aria-label="Text to use"
        value={text}
        onChange={(e) => setText(e.target.value)}
        className={cn(textareaClass, "min-h-48")}
      />

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          disabled={!text.trim()}
          onClick={() => onInsert(text.trim(), "add")}
        >
          {hasText ? "Add to my backstory" : "Use this"}
        </Button>
        {hasText ? (
          <Button
            type="button"
            variant="outline"
            disabled={!text.trim()}
            onClick={() => onInsert(text.trim(), "replace")}
          >
            Replace my backstory
          </Button>
        ) : null}
      </div>
    </div>
  )
}
