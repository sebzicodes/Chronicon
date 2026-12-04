import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"
import {
  DiscordIcon,
  Globe02Icon,
  InstagramIcon,
  NewTwitterIcon,
  TiktokIcon,
  TwitchIcon,
  YoutubeIcon,
} from "@hugeicons/core-free-icons"

import {
  linkHref,
  SOCIAL_PLATFORMS,
  type SocialLinks,
  type SocialPlatform,
} from "@/lib/profile"

/** Each app's icon (hugeicons brand icons). */
export const PLATFORM_ICONS: Record<SocialPlatform, IconSvgElement> = {
  discord: DiscordIcon,
  instagram: InstagramIcon,
  x: NewTwitterIcon,
  twitch: TwitchIcon,
  youtube: YoutubeIcon,
  tiktok: TiktokIcon,
  website: Globe02Icon,
}

/** How the account reads on that app: "@handle", a Discord name, a domain. */
function handleLabel(platform: SocialPlatform, handle: string) {
  if (platform === "website")
    return handle.replace(/^https?:\/\//i, "").replace(/\/$/, "")
  if (/^https?:\/\//i.test(handle)) {
    // A pasted profile URL: show its last path part as the username.
    const last = handle.replace(/\/+$/, "").split("/").pop() ?? handle
    return last.startsWith("@") ? last : `@${last}`
  }
  return platform === "discord" ? handle : `@${handle}`
}

/**
 * A profile's social links: each app's icon with the username on that app.
 * Tapping opens the profile there (Discord names aren't linkable, so they're
 * plain text).
 */
export function SocialLinksList({ links }: { links: SocialLinks }) {
  const entries = SOCIAL_PLATFORMS.flatMap((p) =>
    links[p.id] ? [{ ...p, handle: links[p.id]! }] : []
  )
  if (entries.length === 0) return null
  return (
    <ul className="flex flex-wrap gap-2">
      {entries.map((p) => {
        const href = linkHref(p.id, p.handle)
        const label = handleLabel(p.id, p.handle)
        const content = (
          <>
            <HugeiconsIcon
              icon={PLATFORM_ICONS[p.id]}
              className="size-4 shrink-0"
              aria-hidden="true"
            />
            <span className="truncate">{label}</span>
          </>
        )
        const className =
          "inline-flex max-w-full items-center gap-1.5 rounded-full border border-border px-3 py-1 text-sm"
        return (
          <li key={p.id} className="max-w-full">
            {href ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer nofollow"
                aria-label={`${p.label}: ${label}`}
                className={`${className} hover:bg-muted`}
              >
                {content}
              </a>
            ) : (
              <span aria-label={`${p.label}: ${label}`} className={className}>
                {content}
              </span>
            )}
          </li>
        )
      })}
    </ul>
  )
}
