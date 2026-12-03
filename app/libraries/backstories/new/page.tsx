"use client"

import { LibraryLoreFormPage } from "@/components/library-lore-form"

/** Full-screen form for a library backstory (`?edit={id}` edits one). */
export default function NewBackstoryPage() {
  return <LibraryLoreFormPage kind="backstory" />
}
