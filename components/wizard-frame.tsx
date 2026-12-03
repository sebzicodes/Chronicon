"use client"

import { useEffect, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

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
  onCancel,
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
  onCancel: () => void
  onBack: () => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  children: React.ReactNode
}) {
  const isLastStep = stepIndex === stepTitles.length - 1

  // Start each step at the top of the page.
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [stepIndex])

  return (
    <div className="flex min-h-svh flex-col">
      <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-xl flex-col gap-3 px-6 py-4">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm font-medium">{heading}</p>
            <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
              Cancel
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
