"use client"

import { UserAvatar } from "@/components/user-avatar"
import { usePhoto, usePublicName } from "@/hooks/use-handle"

/**
 * How people appear to others across the app: their @username (real names
 * stay private). `fallback` is the name stored alongside, shown for older
 * accounts without a username.
 */
export function PersonName({
  uid,
  fallback,
  className,
}: {
  uid: string
  fallback: string
  className?: string
}) {
  return <span className={className}>{usePublicName(uid, fallback)}</span>
}

/** The person's profile picture, else initials from their @username. */
export function PersonAvatar({
  uid,
  fallback,
  className,
}: {
  uid: string
  fallback: string
  className?: string
}) {
  const name = usePublicName(uid, fallback)
  const photo = usePhoto(uid)
  return (
    <UserAvatar
      name={name.replace(/^@/, "")}
      src={photo}
      className={className}
    />
  )
}
