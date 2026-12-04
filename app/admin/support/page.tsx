"use client"

import { useCallback, useEffect, useState } from "react"
import type { User } from "firebase/auth"

import { AppPage, PageTitle } from "@/components/app-page"
import { Button } from "@/components/ui/button"
import { isAdmin } from "@/lib/admins"

type SupportRequest = {
  uid: string
  email: string
  message: string
  createdAt: number | null
  accountCreated: string | null
  lastSignIn: string | null
  hasTwoFactor: boolean
}

function when(value: number | string | null) {
  if (!value) return "unknown"
  return new Date(value).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
}

/**
 * Admins only: open "Can't get in?" requests. Approve removes the account's
 * lost authenticator and backup codes, so their next sign in goes straight
 * to setting up a new one. Approve only once you're sure it's really them.
 */
export default function SupportRequestsPage() {
  return (
    <AppPage back={{ href: "/settings", label: "Settings" }}>
      {(user) =>
        isAdmin(user.uid) ? (
          <Requests user={user} />
        ) : (
          <p className="text-sm text-muted-foreground">
            This page is for Chronicon admins.
          </p>
        )
      }
    </AppPage>
  )
}

function Requests({ user }: { user: User }) {
  const [requests, setRequests] = useState<SupportRequest[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)

  const call = useCallback(
    async (init?: { uid: string; action: "approve" | "dismiss" }) => {
      const token = await user.getIdToken()
      const response = await fetch("/api/admin/support", {
        method: init ? "POST" : "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: init ? JSON.stringify(init) : undefined,
      })
      const body = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(body.error ?? "Something went wrong.")
      return body as { requests?: SupportRequest[] }
    },
    [user]
  )

  const load = useCallback(() => {
    call()
      .then((body) => {
        setError(null)
        setRequests(body.requests ?? [])
      })
      .catch((err) => setError(err.message))
  }, [call])

  useEffect(() => {
    load()
  }, [load])

  async function act(request: SupportRequest, action: "approve" | "dismiss") {
    if (
      action === "approve" &&
      !window.confirm(
        `Reset two-factor for ${request.email}? Only do this once you're sure it's really them (for example, they emailed you from this address).`
      )
    )
      return
    setBusy(request.uid)
    try {
      await call({ uid: request.uid, action })
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
    } finally {
      setBusy(null)
    }
  }

  return (
    <>
      <PageTitle
        title="Support requests"
        description="People who lost their authenticator and backup codes. Check it's really them, approve, then email them to sign in and set up their new phone."
      />
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {requests === null && !error ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : requests?.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">
          No open requests.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {requests?.map((r) => (
            <li
              key={r.uid}
              className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 text-card-foreground"
            >
              <div>
                <p className="font-medium break-all">{r.email}</p>
                <p className="text-xs text-muted-foreground">
                  Asked {when(r.createdAt)} · account made{" "}
                  {when(r.accountCreated)} · last sign in {when(r.lastSignIn)}
                  {r.hasTwoFactor ? "" : " · two-factor already off"}
                </p>
              </div>
              {r.message ? (
                <p className="text-sm whitespace-pre-wrap">
                  &ldquo;{r.message}&rdquo;
                </p>
              ) : null}
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  disabled={busy === r.uid}
                  onClick={() => act(r, "approve")}
                >
                  Approve: reset two-factor
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busy === r.uid}
                  onClick={() => act(r, "dismiss")}
                >
                  Dismiss
                </Button>
                <a
                  href={`mailto:${r.email}?subject=${encodeURIComponent("Your Chronicon sign in")}&body=${encodeURIComponent("Hi! We've reset two-factor on your Chronicon account. Sign in with your email and password, and you'll be taken straight to setting up your new phone. Save the new backup codes somewhere other than your phone.")}`}
                  className="inline-flex h-8 items-center rounded-md px-3 text-sm text-primary underline-offset-4 hover:underline"
                >
                  Email them
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
