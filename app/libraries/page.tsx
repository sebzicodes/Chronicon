"use client"

import {
  MaskTheaterIcon,
  MonsterIcon,
  Package01Icon,
  QuillWrite01Icon,
  Scroll01Icon,
  Sword01Icon,
} from "@hugeicons/core-free-icons"

import { AppPage, PageTitle } from "@/components/app-page"
import { SectionCard } from "@/components/section-card"

const libraries = [
  {
    title: "Lore",
    body: "Histories, legends and world facts you can reuse across dungeons.",
    icon: Scroll01Icon,
  },
  {
    title: "Backstories",
    body: "Where your heroes came from, and what they're running from.",
    icon: QuillWrite01Icon,
  },
  {
    title: "Characters",
    body: "Your player characters, ready to bring into any dungeon.",
    icon: Sword01Icon,
  },
  {
    title: "NPCs",
    body: "Shopkeepers, rivals and allies to drop into your worlds.",
    icon: MaskTheaterIcon,
  },
  {
    title: "Creatures",
    body: "A bestiary of everything that lurks in the dark.",
    icon: MonsterIcon,
  },
  {
    title: "Items",
    body: "Weapons, relics and loot with their stats and lore.",
    icon: Package01Icon,
  },
] as const

/** Libraries dashboard: reusable content. Each library is a placeholder. */
export default function LibrariesPage() {
  return (
    <AppPage back={{ href: "/dashboard", label: "Dashboard" }}>
      {() => (
        <>
          <PageTitle
            title="Libraries"
            description="Everything you create, kept in one place to reuse across your dungeons."
          />
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {libraries.map((library) => (
              <SectionCard key={library.title} {...library} />
            ))}
          </section>
        </>
      )}
    </AppPage>
  )
}
