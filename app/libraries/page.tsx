"use client"

import {
  LibraryIcon,
  MapsIcon,
  MaskTheaterIcon,
  MonsterIcon,
  Package01Icon,
  QuillWrite01Icon,
  Scroll01Icon,
  Sword01Icon,
} from "@hugeicons/core-free-icons"

import Link from "next/link"

import { AppPage, PageTitle } from "@/components/app-page"
import { buttonVariants } from "@/components/ui/button"
import { SectionCard } from "@/components/section-card"
import { CONTENT_ACCENTS, type Accent } from "@/lib/accents"

type Library = {
  title: string
  body: string
  icon: typeof Scroll01Icon
  href?: string
  accent?: Accent
}

const libraries: Library[] = [
  {
    title: "Lore",
    body: "Histories, legends and world facts you can reuse across dungeons.",
    icon: Scroll01Icon,
    href: "/libraries/lore",
    accent: CONTENT_ACCENTS.lore,
  },
  {
    title: "Backstories",
    body: "Where your heroes came from, and what they're running from.",
    icon: QuillWrite01Icon,
    href: "/libraries/backstories",
    accent: CONTENT_ACCENTS.backstories,
  },
  {
    title: "Characters",
    body: "Your player characters, ready to bring into any dungeon that runs the same rules.",
    icon: Sword01Icon,
    href: "/libraries/characters",
    accent: CONTENT_ACCENTS.characters,
  },
  {
    title: "NPCs",
    body: "Shopkeepers, rivals and allies to drop into your worlds.",
    icon: MaskTheaterIcon,
    href: "/libraries/npcs",
    accent: CONTENT_ACCENTS.npcs,
  },
  {
    title: "Creatures",
    body: "A bestiary of everything that lurks in the dark.",
    icon: MonsterIcon,
    href: "/libraries/creatures",
    accent: CONTENT_ACCENTS.creatures,
  },
  {
    title: "Items & gear",
    body: "Items, equipment, technology and artifacts with their stats, rarity and lore.",
    icon: Package01Icon,
    href: "/libraries/items",
    accent: CONTENT_ACCENTS.items,
  },
  {
    title: "Maps",
    body: "Cities, regions, worlds and star systems, ready to drop into a dungeon.",
    icon: MapsIcon,
    href: "/libraries/maps",
    accent: CONTENT_ACCENTS.maps,
  },
]

/**
 * Libraries dashboard: reusable content (lore, backstories, characters,
 * NPCs, creatures, items).
 */
export default function LibrariesPage() {
  return (
    <AppPage back={{ href: "/dashboard", label: "Dashboard" }} accent="arcane">
      {() => (
        <>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <PageTitle
              icon={LibraryIcon}
              title="Libraries"
              description="Everything you create, kept in one place to reuse across your dungeons."
            />
            <div className="flex flex-wrap gap-2">
              <Link
                href="/browse"
                className={buttonVariants({ variant: "outline" })}
              >
                Browse public
              </Link>
              <Link href="/libraries/new" className={buttonVariants()}>
                Create character, NPC or creature
              </Link>
            </div>
          </div>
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
