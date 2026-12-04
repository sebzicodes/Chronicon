"use client"

import { useEffect, useRef, type FormEvent } from "react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/**
 * Makes the browser's back button (and the phone's back swipe) go back one
 * wizard step instead of leaving the page. While past the first step, one
 * extra "guard" history entry sits on top; popping it steps back and puts
 * it back if there are still steps to go back to. Only one entry is ever
 * added, so leaving the wizard doesn't leave a trail of copies behind.
 *
 * `onBack` returns false if it refused to move (e.g. the user cancelled a
 * "discard?" confirm). Use the returned `back` for the Back button and
 * `leave` instead of router.push/replace when leaving the wizard.
 */
export function useWizardHistory(
  stepIndex: number,
  onBack: () => boolean | void
) {
  const router = useRouter()
  const stepRef = useRef(stepIndex)
  const onBackRef = useRef(onBack)
  const guardRef = useRef(false)
  const leavingRef = useRef<string | null>(null)

  useEffect(() => {
    stepRef.current = stepIndex
    onBackRef.current = onBack
  })

  function pushGuard() {
    window.history.pushState({ ...window.history.state, wizardGuard: true }, "")
    guardRef.current = true
  }

  // Past the first step: make sure the guard entry is there.
  useEffect(() => {
    if (stepIndex > 0 && !guardRef.current && !leavingRef.current) pushGuard()
  }, [stepIndex])

  useEffect(() => {
    function onPopState(event: PopStateEvent) {
      if (leavingRef.current) {
        const url = leavingRef.current
        leavingRef.current = null
        router.replace(url)
        return
      }
      if (event.state?.wizardGuard) {
        // Forward onto the guard (after stepping back to the first step).
        guardRef.current = true
        return
      }
      if (!guardRef.current) return
      guardRef.current = false
      const current = stepRef.current
      const moved = onBackRef.current() !== false
      if ((moved ? current - 1 : current) > 0) pushGuard()
    }
    window.addEventListener("popstate", onPopState)
    return () => window.removeEventListener("popstate", onPopState)
  }, [router])

  return {
    /** For the Back button: same path as the browser's back. */
    back() {
      if (guardRef.current) window.history.back()
      else onBackRef.current()
    },
    /** Leave the wizard, replacing its history entries with `url`. */
    leave(url: string) {
      if (guardRef.current) {
        leavingRef.current = url
        window.history.back()
        // Fallback in case the browser never fires popstate for that back.
        setTimeout(() => {
          if (leavingRef.current !== url) return
          leavingRef.current = null
          router.replace(url)
        }, 1000)
      } else {
        router.replace(url)
      }
    },
  }
}

/**
 * Full-screen, one-step-at-a-time creation layout: sticky header with a
 * progress bar and Cancel, the step's title/hint/body, and a sticky
 * Back/Next footer. The parent owns the step state and validation.
 */
export function WizardFrame({
  heading,
  stepTitles,
  stepIndex,
  title,
  hint,
  error,
  submitting,
  submitLabel,
  submittingLabel,
  cancelLabel = "Cancel",
  onCancel,
  onHome,
  onBack,
  onSubmit,
  children,
}: {
  heading: string
  /** One title per step, for the progress bar. */
  stepTitles: string[]
  stepIndex: number
  title: string
  hint: string
  error: string | null
  submitting: boolean
  submitLabel: string
  submittingLabel: string
  cancelLabel?: string
  onCancel: () => void
  /**
   * Leaves for the main dashboard (the Chronicon wordmark). Defaults to
   * asking before throwing away a half-finished wizard, then going there.
   */
  onHome?: () => void
  onBack: () => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  children: React.ReactNode
}) {
  const isLastStep = stepIndex === stepTitles.length - 1
  const router = useRouter()

  // Start each step at the top of the page.
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [stepIndex])

  return (
    <div className="flex min-h-svh flex-col">
      <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-xl flex-col gap-3 px-6 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={
                  onHome ??
                  (() => {
                    if (
                      stepIndex > 0 &&
                      !window.confirm(
                        "Leave for the dashboard? This won't be saved."
                      )
                    )
                      return
                    router.push("/dashboard")
                  })
                }
                className="font-heading text-sm font-semibold tracking-tight hover:underline"
                aria-label="Chronicon: go to the dashboard"
              >
                Chronicon
              </button>
              <span className="text-muted-foreground" aria-hidden="true">
                /
              </span>
              <p className="truncate text-sm font-medium">{heading}</p>
            </div>
            <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
              {cancelLabel}
            </Button>
          </div>
          <div className="flex gap-1" aria-hidden="true">
            {stepTitles.map((s, index) => (
              <div
                key={`${s}-${index}`}
                className={cn(
                  "h-1 flex-1 rounded-full",
                  index <= stepIndex ? "bg-primary" : "bg-muted"
                )}
              />
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Step {stepIndex + 1} of {stepTitles.length} · {title}
          </p>
        </div>
      </header>

      <form
        onSubmit={onSubmit}
        className="mx-auto flex w-full max-w-xl flex-1 flex-col px-6"
      >
        <div className="flex-1 py-10">
          <h1 className="font-heading text-2xl font-semibold">{title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{hint}</p>

          <div className="mt-8">{children}</div>

          {error ? (
            <p className="mt-4 text-sm text-destructive">{error}</p>
          ) : null}
        </div>

        <div className="sticky bottom-0 -mx-6 flex justify-between gap-2 border-t border-border bg-background/95 px-6 py-4 backdrop-blur">
          <Button
            type="button"
            variant="outline"
            onClick={onBack}
            disabled={submitting || stepIndex === 0}
          >
            Back
          </Button>
          <Button type="submit" disabled={submitting}>
            {isLastStep ? (submitting ? submittingLabel : submitLabel) : "Next"}
          </Button>
        </div>
      </form>
    </div>
  )
}
