"use client"

import { Suspense } from "react"

import { AppPage } from "@/components/app-page"
import { LibraryLoreList } from "@/components/library-lore-list"

/** The Backstories library: the user's backstories. */
export default function BackstoriesLibraryPage() {
  return (
    <AppPage back={{ href: "/libraries", label: "Libraries" }} accent="rose">
      {(user) => (
        <Suspense>
          <LibraryLoreList user={user} kind="backstory" />
        </Suspense>
      )}
    </AppPage>
  )
}
