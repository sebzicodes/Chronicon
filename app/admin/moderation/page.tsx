"use client"

import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import type { User } from "firebase/auth"

import { AppPage, PageTitle } from "@/components/app-page"
import { Tag } from "@/components/form-fields"
import { PersonName } from "@/components/person"
import { Button } from "@/components/ui/button"
import { REPORT_REASONS } from "@/lib/moderation/reports"
import { cn } from "@/lib/utils"

type QueueItem = {
  path: string
  kind: string
  owner: string
  reasons: string[]
  reporters: number
  minorSafety: boolean
  notes: string[]
  latest: number
  source: "reports" | "filter"
  title: string
  text: string
  image: string | null
  state: string
}
type WatchItem = { path: string; owner: string; title: string; watch: string[] }
type AuditEntry = {
  id: string
  admin: string
  action: string
  path: string
  owner: string
  why: string
  at: number
}
type Data = { queue: QueueItem[]; watch: WatchItem[]; audit: AuditEntry[] }

const ACTIONS: { id: string; label: string; danger?: boolean; ask: string }[] =
  [
    { id: "approve", label: "Approve", ask: "Why is it fine? (optional)" },
    { id: "keep-unlisted", label: "Keep unlisted", ask: "Why? (optional)" },
    {
      id: "remove",
      label: "Remove",
      danger: true,
      ask: "Why remove it? (the owner sees this, and gets a strike)",
    },
    { id: "warn", label: "Warn user", ask: "The warning they'll see:" },
    {
      id: "suspend",
      label: "Suspend user",
      danger: true,
      ask: "Why suspend them?",
    },
  ]

function reasonLabel(id: string) {
  return REPORT_REASONS.find((r) => r.id === id)?.label ?? id
}

/** Where an admin can open the thing itself, if anywhere. */
function hrefFor(path: string) {
  const [col, id, sub] = path.split("/")
  if (col === "users" || col === "handles") return `/players/${id}`
  if (col === "dungeons") return `/dungeons/${id}`
  if (col === "collectives") return `/collectives/${id}`
  if (col === "chats" || sub === "messages") return null
  if (col === "lore") return `/libraries/lore/${id}`
  return `/libraries/${col}/${id}`
}

/**
 * Moderators only (the `admin` custom claim, checked on the server too):
 * the queue of reported and flagged things (a child's safety first), the
 * low-priority Watch list, and the audit log. documentation/moderation.md.
 */
export default function ModerationPage() {
  return (
    <AppPage back={{ href: "/settings", label: "Settings" }}>
      {(user) => <Gate user={user} />}
    </AppPage>
  )
}

function Gate({ user }: { user: User }) {
  const [admin, setAdmin] = useState<boolean | null>(null)
  useEffect(() => {
    user
      .getIdTokenResult(true)
      .then((t) => setAdmin(t.claims.admin === true))
      .catch(() => setAdmin(false))
  }, [user])
  if (admin === null)
    return <p className="text-sm text-muted-foreground">Loading…</p>
  if (!admin)
    return (
      <p className="text-sm text-muted-foreground">
        This page is for Chronicon moderators.
      </p>
    )
  return <Console user={user} />
}

function Console({ user }: { user: User }) {
  const [data, setData] = useState<Data | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [tab, setTab] = useState<"queue" | "watch" | "audit">("queue")
  const [busy, setBusy] = useState<string | null>(null)

  const call = useCallback(
    async (body?: Record<string, unknown>) => {
      const response = await fetch("/api/admin/moderation", {
        method: body ? "POST" : "GET",
        headers: {
          Authorization: `Bearer ${await user.getIdToken()}`,
          "Content-Type": "application/json",
        },
        body: body ? JSON.stringify(body) : undefined,
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.error ?? "Something went wrong.")
      return result
    },
    [user]
  )

  const load = useCallback(() => {
    call()
      .then((d) => setData(d as Data))
      .catch((err) => setError(err.message))
  }, [call])
  useEffect(load, [load])

  async function act(
    action: string,
    item: { path: string; owner: string },
    ask: string
  ) {
    const why = window.prompt(ask, "")
    if (why === null) return
    setBusy(`${item.path}:${action}`)
    setError(null)
    try {
      await call({ action, path: item.path, owner: item.owner, why })
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't do that.")
    } finally {
      setBusy(null)
    }
  }

  async function childSafety(item: QueueItem) {
    if (
      !window.confirm(
        "Child sexual abuse material? This preserves the evidence (locked, never deleted by the app), removes it from view and suspends the account. You must then report it to NCMEC's CyberTipline. Don't download or share it."
      )
    )
      return
    await act(
      "child-safety",
      item,
      "Notes for the record (what you saw, when):"
    )
  }

  return (
    <>
      <PageTitle
        title="Moderation"
        description="Reported and flagged things, a child's safety first. Every action is logged."
      />
      <div className="flex gap-2" role="tablist">
        {(
          [
            ["queue", `Queue${data ? ` (${data.queue.length})` : ""}`],
            ["watch", `Watch${data ? ` (${data.watch.length})` : ""}`],
            ["audit", "Audit log"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm",
              tab === id
                ? "border-primary bg-primary/10"
                : "border-border hover:bg-muted"
            )}
          >
            {label}
          </button>
        ))}
        <Button variant="ghost" size="sm" className="ml-auto" onClick={load}>
          Refresh
        </Button>
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {!data ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : tab === "queue" ? (
        data.queue.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">
            Nothing waiting. 🎉
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {data.queue.map((item) => {
              const href = hrefFor(item.path)
              return (
                <li
                  key={item.path}
                  className={cn(
                    "flex flex-col gap-3 rounded-xl border bg-card p-4",
                    item.minorSafety ? "border-destructive" : "border-border"
                  )}
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    {item.minorSafety ? (
                      <span className="rounded-full bg-destructive px-2 py-0.5 text-xs font-semibold text-white">
                        Child safety
                      </span>
                    ) : null}
                    <Tag>{item.kind}</Tag>
                    <Tag>
                      {item.source === "filter"
                        ? "Word filter"
                        : `${item.reporters} ${item.reporters === 1 ? "report" : "reports"}`}
                    </Tag>
                    {item.reasons.map((r) => (
                      <Tag key={r}>{reasonLabel(r)}</Tag>
                    ))}
                  </div>
                  <div>
                    <p className="font-medium break-words">{item.title}</p>
                    <p className="text-xs text-muted-foreground">
                      By{" "}
                      <PersonName
                        uid={item.owner}
                        fallback={item.owner || "?"}
                      />{" "}
                      · {item.state} · {item.path}
                    </p>
                  </div>
                  {item.image ? (
                    // eslint-disable-next-line @next/next/no-img-element -- a held data URL
                    <img
                      src={item.image}
                      alt="Reported profile picture"
                      className="size-32 rounded-lg object-cover blur-md transition hover:blur-none"
                    />
                  ) : null}
                  {item.text ? (
                    <p className="max-h-40 overflow-y-auto rounded-lg bg-muted/50 p-3 text-sm whitespace-pre-wrap">
                      {item.text}
                    </p>
                  ) : null}
                  {item.notes.length ? (
                    <ul className="list-disc pl-5 text-xs text-muted-foreground">
                      {item.notes.map((n, i) => (
                        <li key={i}>{n}</li>
                      ))}
                    </ul>
                  ) : null}
                  <div className="flex flex-wrap gap-2">
                    {href ? (
                      <Link
                        href={href}
                        className="self-center text-sm text-primary underline"
                      >
                        Open
                      </Link>
                    ) : null}
                    {ACTIONS.map((a) => (
                      <Button
                        key={a.id}
                        size="sm"
                        variant={a.danger ? "outline" : "secondary"}
                        className={a.danger ? "text-destructive" : undefined}
                        disabled={busy !== null}
                        onClick={() => act(a.id, item, a.ask)}
                      >
                        {busy === `${item.path}:${a.id}` ? "…" : a.label}
                      </Button>
                    ))}
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={busy !== null}
                      onClick={() => childSafety(item)}
                    >
                      Child abuse material
                    </Button>
                  </div>
                </li>
              )
            })}
          </ul>
        )
      ) : tab === "watch" ? (
        data.watch.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing tagged.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-border">
            {data.watch.map((w) => {
              const href = hrefFor(w.path)
              return (
                <li
                  key={w.path}
                  className="flex flex-wrap items-center gap-2 py-2 text-sm"
                >
                  {href ? (
                    <Link href={href} className="font-medium underline">
                      {w.title}
                    </Link>
                  ) : (
                    <span className="font-medium">{w.title}</span>
                  )}
                  {w.watch.map((word) => (
                    <Tag key={word}>{word}</Tag>
                  ))}
                  <Button
                    size="sm"
                    variant="ghost"
                    className="ml-auto text-destructive"
                    onClick={() =>
                      act(
                        "remove",
                        w,
                        "Why remove it? (the owner sees this, and gets a strike)"
                      )
                    }
                  >
                    Remove
                  </Button>
                </li>
              )
            })}
          </ul>
        )
      ) : (
        <ul className="flex flex-col divide-y divide-border text-sm">
          {data.audit.map((a) => (
            <li key={a.id} className="py-2">
              <span className="font-medium">{a.action}</span>{" "}
              <span className="text-muted-foreground">
                {a.path || a.owner} · by{" "}
                <PersonName uid={a.admin} fallback="admin" /> ·{" "}
                {a.at ? new Date(a.at).toLocaleString() : "just now"}
              </span>
              {a.why ? (
                <p className="text-xs text-muted-foreground">{a.why}</p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
