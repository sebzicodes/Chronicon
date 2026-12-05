"use client"

import { useSearchParams } from "next/navigation"
import { Suspense } from "react"
import type { User } from "firebase/auth"
import {
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore"

import { BROWSE_ICONS } from "@/components/browse-icons"
import { AppPage, PageTitle } from "@/components/app-page"
import { ItemsEditor } from "@/components/items-editor"
import { PlayerMadeSection } from "@/components/public-listing"
import { useLibraryItems } from "@/hooks/use-library-items"
import { db } from "@/lib/firebase"
import { publicCategory } from "@/lib/public-listings"
import type { ItemFields } from "@/lib/items"
import { withTimeout } from "@/lib/save"

/**
 * The Items library: the user's own items (each with its own privacy
 * setting), made by hand or copied from the built-in catalog.
 */
export default function ItemsLibraryPage() {
  return (
    <AppPage back={{ href: "/libraries", label: "Libraries" }} accent="gold">
      {(user) => (
        <>
          <PageTitle
            icon={BROWSE_ICONS.items}
            title="Items & gear"
            description="Items, equipment, technology and artifacts, all built the same way. Make your own or start from the catalog, then add them to your dungeons."
          />
          <Suspense>
            <ItemsLibrary user={user} />
          </Suspense>
          <PlayerMadeSection user={user} category={publicCategory("items")!} />
        </>
      )}
    </AppPage>
  )
}

function ItemsLibrary({ user }: { user: User }) {
  const library = useLibraryItems(user.uid)
  // "Edit" on an item's page lands here with ?edit={id}.
  const editId = useSearchParams().get("edit") ?? undefined

  async function onSave(item: ItemFields, id: string | undefined) {
    if (id) {
      // An edit unlists public content until it's checked again
      // (firestore.rules; components/publish-watcher.tsx re-checks it).
      await withTimeout(
        updateDoc(doc(db, "items", id), { ...item, listed: false })
      )
    } else {
      // Id reserved up front, so a retry after a timeout overwrites rather
      // than duplicates (lib/save.ts).
      const ref = doc(collection(db, "items"))
      await withTimeout(
        setDoc(ref, { ...item, owner: user.uid, createdAt: serverTimestamp() })
      )
    }
  }

  async function onRemove(id: string) {
    await deleteDoc(doc(db, "items", id))
  }

  if (!library) return <p className="text-sm text-muted-foreground">Loading…</p>
  if (library.error)
    return <p className="text-sm text-destructive">{library.error}</p>

  return (
    <ItemsEditor
      // Remount when ?edit= changes so the form picks the item up.
      key={editId ?? ""}
      items={library.items}
      onSave={onSave}
      onRemove={onRemove}
      catalog={{ world: undefined }}
      viewHref={(item) => `/libraries/items/${item.id}`}
      startEditingId={editId}
    />
  )
}
