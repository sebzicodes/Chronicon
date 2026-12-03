"use client"

import { useEffect, useRef } from "react"

/**
 * Outlines the entry that was just created or edited (`?created=` on the
 * dungeon lobby) and scrolls it into view once its list has loaded.
 */
export function useHighlight(id: string | undefined, loaded: boolean) {
  const elements = useRef(new Map<string, HTMLElement>())
  const scrolled = useRef(false)

  useEffect(() => {
    if (!id || !loaded || scrolled.current) return
    const element = elements.current.get(id)
    if (!element) return
    scrolled.current = true
    element.scrollIntoView({ behavior: "smooth", block: "center" })
  })

  return {
    is: (entryId: string) => entryId === id,
    ref: (entryId: string) => (element: HTMLElement | null) => {
      if (element) elements.current.set(entryId, element)
      else elements.current.delete(entryId)
    },
  }
}
