"use client"

import { Suspense } from "react"

import { AppPage } from "@/components/app-page"
import { LibraryLoreList } from "@/components/library-lore-list"

/** The Lore library: the user's reusable lore entries. */
export default function LoreLibraryPage() {
  return (
    <AppPage back={{ href: "/libraries", label: "Libraries" }} accent="arcane">
      {(user) => (
        <Suspense>
          <LibraryLoreList user={user} kind="lore" />
        </Suspense>
      )}
    </AppPage>
  )
}
