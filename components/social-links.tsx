"use client"

import { useState } from "react"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"
import {
  BlueskyIcon,
  Cancel01Icon,
  DiscordIcon,
  DribbbleIcon,
  Facebook01Icon,
  GithubIcon,
  Globe02Icon,
  InstagramIcon,
  KoFiIcon,
  Linkedin01Icon,
  MastodonIcon,
  MediumIcon,
  NewTwitterIcon,
  PaypalIcon,
  PinterestIcon,
  RedditIcon,
  SnapchatIcon,
  SoundcloudIcon,
  SpotifyIcon,
  TelegramIcon,
  ThreadsIcon,
  TiktokIcon,
  TumblrIcon,
  TwitchIcon,
  VimeoIcon,
  WhatsappIcon,
  YoutubeIcon,
} from "@hugeicons/core-free-icons"

import { inputClass } from "@/components/form-fields"
import { Button } from "@/components/ui/button"
import {
  describeLink,
  LINK_MAX,
  LINKS_MAX,
  normalizeLink,
  type SiteId,
} from "@/lib/links"
import { cn } from "@/lib/utils"

/** Each site's icon (hugeicons brand icons); unknown sites get a globe. */
const SITE_ICONS: Record<SiteId, IconSvgElement> = {
  instagram: InstagramIcon,
  x: NewTwitterIcon,
  tiktok: TiktokIcon,
  youtube: YoutubeIcon,
  twitch: TwitchIcon,
  discord: DiscordIcon,
  facebook: Facebook01Icon,
  reddit: RedditIcon,
  github: GithubIcon,
  linkedin: Linkedin01Icon,
  bluesky: BlueskyIcon,
  threads: ThreadsIcon,
  mastodon: MastodonIcon,
  spotify: SpotifyIcon,
  soundcloud: SoundcloudIcon,
  pinterest: PinterestIcon,
  snapchat: SnapchatIcon,
  tumblr: TumblrIcon,
  telegram: TelegramIcon,
  whatsapp: WhatsappIcon,
  vimeo: VimeoIcon,
  medium: MediumIcon,
  kofi: KoFiIcon,
  paypal: PaypalIcon,
  dribbble: DribbbleIcon,
  website: Globe02Icon,
}

const chipClass =
  "inline-flex max-w-full items-center gap-1.5 rounded-full border border-border px-3 py-1 text-sm"

/** One link as a chip: the site's icon and the account name there. */
function LinkChip({
  link,
  children,
}: {
  link: string
  children?: React.ReactNode
}) {
  const info = describeLink(link)
  const content = (
    <>
      <HugeiconsIcon
        icon={SITE_ICONS[info.site]}
        className="size-4 shrink-0"
        aria-hidden="true"
      />
      <span className="truncate">{info.name}</span>
    </>
  )
  const label = `${info.siteLabel}: ${info.name}`
  return (
    <span className="inline-flex max-w-full items-center gap-1">
      {info.href ? (
        <a
          href={info.href}
          target="_blank"
          rel="noopener noreferrer nofollow"
          aria-label={label}
          title={label}
          className={cn(chipClass, "hover:bg-muted")}
        >
          {content}
        </a>
      ) : (
        <span aria-label={label} title={label} className={chipClass}>
          {content}
        </span>
      )}
      {children}
    </span>
  )
}

/** A profile's links, each styled by its site. */
export function SocialLinksList({ links }: { links: string[] }) {
  if (links.length === 0) return null
  return (
    <ul className="flex flex-wrap gap-2">
      {links.map((link) => (
        <li key={link} className="max-w-full">
          <LinkChip link={link} />
        </li>
      ))}
    </ul>
  )
}

/** Edit profile's links: the current ones (remove ×) and Add link. */
export function LinksEditor({
  links,
  onChange,
}: {
  links: string[]
  onChange: (links: string[]) => void
}) {
  const [text, setText] = useState("")
  const [error, setError] = useState<string | null>(null)
  const preview = text.trim() ? normalizeLink(text) : null

  function add() {
    const result = normalizeLink(text)
    if (!result.ok) {
      setError(result.error)
      return
    }
    if (links.includes(result.url)) {
      setError("That link is already on your profile.")
      return
    }
    onChange([...links, result.url])
    setText("")
    setError(null)
  }

  return (
    <div className="flex flex-col gap-3">
      {links.length ? (
        <ul className="flex flex-wrap gap-2">
          {links.map((link) => (
            <li key={link} className="max-w-full">
              <LinkChip link={link}>
                <button
                  type="button"
                  aria-label={`Remove ${describeLink(link).name}`}
                  onClick={() => onChange(links.filter((l) => l !== link))}
                  className="flex size-7 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <HugeiconsIcon icon={Cancel01Icon} className="size-4" />
                </button>
              </LinkChip>
            </li>
          ))}
        </ul>
      ) : null}

      {links.length < LINKS_MAX ? (
        <div className="flex flex-col gap-1.5">
          <div className="flex gap-2">
            <input
              aria-label="Link to add"
              type="url"
              inputMode="url"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              maxLength={LINK_MAX}
              value={text}
              onChange={(event) => {
                setText(event.target.value)
                setError(null)
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault()
                  add()
                }
              }}
              placeholder="Paste a link: instagram.com/you, your Discord server…"
              className={cn(inputClass, "flex-1")}
            />
            <Button type="button" variant="outline" onClick={add}>
              Add link
            </Button>
          </div>
          {preview?.ok ? (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              Will show as <LinkChip link={preview.url} />
            </div>
          ) : null}
          {error ? <p className="text-xs text-destructive">{error}</p> : null}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">
          That&apos;s the most links ({LINKS_MAX}). Remove one to add another.
        </p>
      )}
    </div>
  )
}
