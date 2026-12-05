"use client"

import { useParams } from "next/navigation"

import { AppPage } from "@/components/app-page"
import { LibraryLoreDetail } from "@/components/library-lore-detail"

/** One library backstory. */
export default function BackstoryPage() {
  const { id } = useParams<{ id: string }>()
  return (
    <AppPage
      back={{ href: "/libraries/backstories", label: "Backstories" }}
      accent="rose"
    >
      {(user) => (
        <LibraryLoreDetail key={id} user={user} kind="backstory" id={id} />
      )}
    </AppPage>
  )
}
