"use client"

import { useParams } from "next/navigation"

import { AppPage } from "@/components/app-page"
import { LibraryLoreDetail } from "@/components/library-lore-detail"

/** One library lore entry. */
export default function LorePage() {
  const { id } = useParams<{ id: string }>()
  return (
    <AppPage back={{ href: "/libraries/lore", label: "Lore" }} accent="arcane">
      {(user) => <LibraryLoreDetail key={id} user={user} kind="lore" id={id} />}
    </AppPage>
  )
}
