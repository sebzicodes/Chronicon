"use client"

import { LibraryLoreFormPage } from "@/components/library-lore-form"

/** Full-screen form for a library lore entry (`?edit={id}` edits one). */
export default function NewLorePage() {
  return <LibraryLoreFormPage kind="lore" />
}
