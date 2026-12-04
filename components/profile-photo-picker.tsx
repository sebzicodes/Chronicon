"use client"

import { useRef, useState } from "react"
import type { User } from "firebase/auth"

import { Button } from "@/components/ui/button"
import { UserAvatar } from "@/components/user-avatar"
import { usePhoto } from "@/hooks/use-handle"
import {
  photoToDataUrl,
  removeProfilePhoto,
  setProfilePhoto,
} from "@/lib/profile-photo"

/**
 * The big avatar on your own profile, with Add / Change / Remove photo.
 * Needs a username first (the photo lives on the @username record).
 */
export function ProfilePhotoPicker({
  user,
  name,
  hasUsername,
}: {
  user: User
  name: string
  hasUsername: boolean
}) {
  const photo = usePhoto(user.uid)
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function choose(file: File | undefined) {
    if (!file) return
    setBusy(true)
    setError(null)
    try {
      await setProfilePhoto(user.uid, await photoToDataUrl(file))
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save the photo.")
    } finally {
      setBusy(false)
      if (input.current) input.current.value = ""
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={() => input.current?.click()}
        disabled={!hasUsername || busy}
        className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        aria-label={photo ? "Change profile picture" : "Add a profile picture"}
      >
        <UserAvatar name={name} src={photo} className="size-24 text-3xl" />
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => choose(event.target.files?.[0])}
      />
      {hasUsername ? (
        <div className="flex gap-1">
          <Button
            size="sm"
            variant="ghost"
            disabled={busy}
            onClick={() => input.current?.click()}
          >
            {busy ? "Saving…" : photo ? "Change photo" : "Add photo"}
          </Button>
          {photo ? (
            <Button
              size="sm"
              variant="ghost"
              disabled={busy}
              onClick={() => {
                setBusy(true)
                setError(null)
                removeProfilePhoto(user.uid)
                  .catch((err) =>
                    setError(
                      err instanceof Error ? err.message : "Couldn't remove it."
                    )
                  )
                  .finally(() => setBusy(false))
              }}
            >
              Remove
            </Button>
          ) : null}
        </div>
      ) : null}
      {error ? (
        <p className="max-w-48 text-center text-xs text-destructive">{error}</p>
      ) : null}
    </div>
  )
}
