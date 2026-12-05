import Link from "next/link"

import { LEGAL_CONTACT_EMAIL, LEGAL_UPDATED } from "@/lib/legal"

/** Layout for the public policy pages. */
export function LegalPage({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <main className="mx-auto flex min-h-svh max-w-2xl flex-col gap-8 px-6 py-16">
      <Link href="/" className="text-sm text-muted-foreground hover:underline">
        ← Chronicon
      </Link>
      <div>
        <h1 className="font-heading text-3xl font-semibold tracking-tight">
          {title}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Last updated {LEGAL_UPDATED}
        </p>
      </div>
      <div className="flex flex-col gap-6 text-sm leading-relaxed [&_h2]:font-heading [&_h2]:text-lg [&_h2]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_section]:flex [&_section]:flex-col [&_section]:gap-2">
        {children}
      </div>
      <nav className="flex flex-wrap gap-4 border-t border-border pt-6 text-xs text-muted-foreground">
        <Link href="/terms" className="underline">
          Terms
        </Link>
        <Link href="/privacy" className="underline">
          Privacy
        </Link>
        <Link href="/community-guidelines" className="underline">
          Community guidelines
        </Link>
        <Link href="/licenses" className="underline">
          Licenses
        </Link>
      </nav>
    </main>
  )
}

/** The contact line, or an honest note while there isn't one yet. */
export function Contact() {
  return LEGAL_CONTACT_EMAIL ? (
    <a href={`mailto:${LEGAL_CONTACT_EMAIL}`} className="underline">
      {LEGAL_CONTACT_EMAIL}
    </a>
  ) : (
    <span>
      the contact address that will be listed here before Chronicon opens to the
      public
    </span>
  )
}
