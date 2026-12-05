"use client"

import { Compass01Icon } from "@hugeicons/core-free-icons"
import { AppPage, PageTitle } from "@/components/app-page"
import { BROWSE_ICONS } from "@/components/browse-icons"
import { SectionCard } from "@/components/section-card"
import { CONTENT_ACCENTS } from "@/lib/accents"
import { PUBLIC_CATEGORIES } from "@/lib/public-listings"

/**
 * Browse: public listings of everything people make, one per category.
 * Only entries their owner set to Public show up (lib/visibility.ts).
 */
export default function BrowsePage() {
  return (
    <AppPage back={{ href: "/dashboard", label: "Dashboard" }} accent="gold">
      {() => (
        <>
          <PageTitle
            icon={Compass01Icon}
            title="Browse"
            description="Everything other players and DMs have made public. Open anything to read it, then save a copy to your own library."
          />
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PUBLIC_CATEGORIES.map((c) => (
              <SectionCard
                key={c.id}
                icon={BROWSE_ICONS[c.id]}
                title={c.title}
                body={c.body}
                href={`/browse/${c.id}`}
                accent={CONTENT_ACCENTS[c.id]}
              />
            ))}
          </section>
        </>
      )}
    </AppPage>
  )
}
