"use client"

import Link from "next/link"
import { useParams, useSearchParams } from "next/navigation"
import { Suspense } from "react"
import type { User } from "firebase/auth"

import { AppPage, PageTitle } from "@/components/app-page"
import { CONTENT_ACCENTS } from "@/lib/accents"
import { BROWSE_ICONS } from "@/components/browse-icons"
import { PublicListing } from "@/components/public-listing"
import { buttonVariants } from "@/components/ui/button"
import { isItemKind } from "@/lib/items"
import { publicCategory, type PublicCategory } from "@/lib/public-listings"
import { isRarity } from "@/lib/rarity"
import { isSystemId } from "@/lib/systems"
import { isWorldId } from "@/lib/worlds"

/**
 * One public listing: /browse/dungeons, /browse/items, /browse/maps…
 * Everyone's Public entries (yours tagged "Yours"), with search and the
 * category's filters; `?world=`, `?system=`, `?kind=`, `?rarity=` preset
 * them. The same listing sits at the bottom of each library page.
 */
export default function BrowseCategoryPage() {
  const { category: id } = useParams<{ category: string }>()
  const category = publicCategory(id)

  return (
    <AppPage
      back={{ href: "/browse", label: "Browse" }}
      accent={category ? CONTENT_ACCENTS[category.id] : undefined}
    >
      {(user) =>
        category ? (
          <Suspense>
            <Listing key={category.id} user={user} category={category} />
          </Suspense>
        ) : (
          <p className="text-muted-foreground">There&apos;s nothing here.</p>
        )
      }
    </AppPage>
  )
}

function Listing({ user, category }: { user: User; category: PublicCategory }) {
  const params = useSearchParams()
  const world = params.get("world")
  const system = params.get("system")
  const kind = params.get("kind")
  const rarity = params.get("rarity")

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageTitle
          title={`Public ${category.title.toLowerCase()}`}
          description={category.body}
          icon={BROWSE_ICONS[category.id]}
        />
        <Link
          href={category.libraryHref}
          className={buttonVariants({ variant: "outline" })}
        >
          Your {category.title.toLowerCase()}
        </Link>
      </div>
      <PublicListing
        user={user}
        category={category}
        initial={{
          world: isWorldId(world) ? world : null,
          system: isSystemId(system) ? system : null,
          itemKind: isItemKind(kind) ? kind : null,
          rarity: isRarity(rarity) ? rarity : null,
        }}
      />
    </>
  )
}
