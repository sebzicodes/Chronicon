"use client"

/** Under 13: nothing is kept, and sign-up stays closed on this device. */
export function Underage() {
  return (
    <div className="flex min-h-svh items-center justify-center px-6">
      <div className="w-full max-w-sm rounded-xl border border-border bg-card p-8 text-card-foreground">
        <h1 className="font-heading text-xl font-semibold">
          Chronicon is for ages 13 and up
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Sorry! You need to be at least 13 to have an account, so we
          haven&apos;t kept anything you entered. Come back when you&apos;re 13.
        </p>
      </div>
    </div>
  )
}
