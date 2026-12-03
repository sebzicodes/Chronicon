"use client"

import { useCallback, useEffect, useState } from "react"

/**
 * Which accordion sections are open, remembered per page key in
 * localStorage (best effort: private windows just start fresh). `force`
 * opens a section on arrival, e.g. the one something was just created in.
 */
export function useOpenSections(storageKey: string, force?: string) {
  const [open, setOpen] = useState<string[]>(() => {
    let saved: string[] = []
    try {
      const raw = window.localStorage.getItem(storageKey)
      if (raw) saved = JSON.parse(raw) as string[]
    } catch {
      saved = []
    }
    return force && !saved.includes(force) ? [...saved, force] : saved
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(open))
    } catch {
      // Storage unavailable: the open state just isn't remembered.
    }
  }, [storageKey, open])

  const toggle = useCallback(
    (id: string) =>
      setOpen((prev) =>
        prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
      ),
    []
  )

  return { open, toggle, setAll: setOpen }
}
