import type { Metadata } from "next"
import Link from "next/link"

import { SRD_ATTRIBUTION } from "@/lib/systems"

export const metadata: Metadata = {
  title: "Licenses · Chronicon",
}

/** Public attribution page for third-party rules content. */
export default function LicensesPage() {
  return (
    <main className="mx-auto flex min-h-svh max-w-2xl flex-col gap-8 px-6 py-16">
      <Link href="/" className="text-sm text-muted-foreground hover:underline">
        ← Chronicon
      </Link>
      <h1 className="font-heading text-3xl font-semibold tracking-tight">
        Licenses
      </h1>

      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-lg font-semibold">
          Strict mode: System Reference Document 5.2
        </h2>
        <p className="text-sm">{SRD_ATTRIBUTION}</p>
        <p className="text-sm text-muted-foreground">
          Chronicon uses only SRD content for strict mode, rewritten in its own
          words where it describes rules. Chronicon is not affiliated with,
          endorsed or sponsored by Wizards of the Coast.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-lg font-semibold">
          Creative mode: Chronicon&apos;s 2d6 moves
        </h2>
        <p className="text-sm">
          Creative mode is Chronicon&apos;s own system, inspired by the 2d6
          moves-based design of games Powered by the Apocalypse. Its stats,
          moves, playbooks and text are original. Chronicon is not affiliated
          with or endorsed by the creators of Apocalypse World.
        </p>
      </section>
    </main>
  )
}
