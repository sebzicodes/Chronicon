// Profile links: any URL. The site is recognised from the address, which
// decides the icon and how the account is named (e.g.
// instagram.com/gabe → Instagram · @gabe). Unknown sites show their domain.
// Icons per site live in components/social-links.tsx.

export const LINKS_MAX = 10
export const LINK_MAX = 200

export type SiteId =
  | "instagram"
  | "x"
  | "tiktok"
  | "youtube"
  | "twitch"
  | "discord"
  | "facebook"
  | "reddit"
  | "github"
  | "linkedin"
  | "bluesky"
  | "threads"
  | "mastodon"
  | "spotify"
  | "soundcloud"
  | "pinterest"
  | "snapchat"
  | "tumblr"
  | "telegram"
  | "whatsapp"
  | "vimeo"
  | "medium"
  | "kofi"
  | "paypal"
  | "dribbble"
  | "website"

export type LinkInfo = {
  /** The full URL (with https://), or null for old non-URL entries. */
  href: string | null
  site: SiteId
  /** "Instagram", "Discord", or the domain for unknown sites. */
  siteLabel: string
  /** How the account reads there: "@gabe", "u/gabe", "Discord server"… */
  name: string
}

type Site = {
  id: SiteId
  label: string
  hosts: string[]
  /** Account name from the URL's path parts; null = use the domain. */
  name?: (parts: string[], url: URL) => string | null
}

const at = (s: string | undefined) =>
  s ? (s.startsWith("@") ? s : `@${s}`) : null

const SITES: Site[] = [
  {
    id: "instagram",
    label: "Instagram",
    hosts: ["instagram.com"],
    name: (p) => at(p[0]),
  },
  {
    id: "x",
    label: "X",
    hosts: ["x.com", "twitter.com"],
    name: (p) => at(p[0]),
  },
  {
    id: "tiktok",
    label: "TikTok",
    hosts: ["tiktok.com"],
    name: (p) => at(p[0]),
  },
  {
    id: "youtube",
    label: "YouTube",
    hosts: ["youtube.com", "youtu.be"],
    name: (p) =>
      p[0]?.startsWith("@")
        ? p[0]
        : p[0] === "c" || p[0] === "user"
          ? (p[1] ?? null)
          : p[0] === "channel"
            ? "YouTube channel"
            : null,
  },
  {
    id: "twitch",
    label: "Twitch",
    hosts: ["twitch.tv"],
    name: (p) => p[0] ?? null,
  },
  {
    id: "discord",
    label: "Discord",
    hosts: ["discord.com", "discord.gg", "discordapp.com"],
    name: (p, url) =>
      url.hostname.endsWith("discord.gg") || p[0] === "invite"
        ? "Discord server"
        : p[0] === "users"
          ? "Discord profile"
          : null,
  },
  {
    id: "facebook",
    label: "Facebook",
    hosts: ["facebook.com", "fb.com"],
    name: (p) => p[0] ?? null,
  },
  {
    id: "reddit",
    label: "Reddit",
    hosts: ["reddit.com"],
    name: (p) =>
      (p[0] === "user" || p[0] === "u") && p[1]
        ? `u/${p[1]}`
        : p[0] === "r" && p[1]
          ? `r/${p[1]}`
          : null,
  },
  {
    id: "github",
    label: "GitHub",
    hosts: ["github.com"],
    name: (p) => p[0] ?? null,
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    hosts: ["linkedin.com"],
    name: (p) => (p[0] === "in" ? (p[1] ?? null) : null),
  },
  {
    id: "bluesky",
    label: "Bluesky",
    hosts: ["bsky.app"],
    name: (p) => (p[0] === "profile" ? at(p[1]) : null),
  },
  {
    id: "threads",
    label: "Threads",
    hosts: ["threads.net", "threads.com"],
    name: (p) => at(p[0]),
  },
  {
    id: "mastodon",
    label: "Mastodon",
    hosts: ["mastodon.social", "mastodon.online", "mas.to"],
    name: (p, url) =>
      p[0]?.startsWith("@") ? `${p[0]}@${url.hostname}` : null,
  },
  {
    id: "spotify",
    label: "Spotify",
    hosts: ["open.spotify.com", "spotify.com"],
  },
  {
    id: "soundcloud",
    label: "SoundCloud",
    hosts: ["soundcloud.com"],
    name: (p) => p[0] ?? null,
  },
  {
    id: "pinterest",
    label: "Pinterest",
    hosts: ["pinterest.com"],
    name: (p) => p[0] ?? null,
  },
  {
    id: "snapchat",
    label: "Snapchat",
    hosts: ["snapchat.com"],
    name: (p) => (p[0] === "add" ? (p[1] ?? null) : null),
  },
  {
    id: "tumblr",
    label: "Tumblr",
    hosts: ["tumblr.com"],
    name: (p) => p[0] ?? null,
  },
  {
    id: "telegram",
    label: "Telegram",
    hosts: ["t.me", "telegram.me"],
    name: (p) => at(p[0]),
  },
  { id: "whatsapp", label: "WhatsApp", hosts: ["wa.me", "whatsapp.com"] },
  {
    id: "vimeo",
    label: "Vimeo",
    hosts: ["vimeo.com"],
    name: (p) => p[0] ?? null,
  },
  {
    id: "medium",
    label: "Medium",
    hosts: ["medium.com"],
    name: (p) => p[0] ?? null,
  },
  {
    id: "kofi",
    label: "Ko-fi",
    hosts: ["ko-fi.com"],
    name: (p) => p[0] ?? null,
  },
  {
    id: "paypal",
    label: "PayPal",
    hosts: ["paypal.me", "paypal.com"],
    name: (p) => (p[0] === "paypalme" ? (p[1] ?? null) : (p[0] ?? null)),
  },
  {
    id: "dribbble",
    label: "Dribbble",
    hosts: ["dribbble.com"],
    name: (p) => p[0] ?? null,
  },
]

function matches(hostname: string, host: string) {
  return hostname === host || hostname.endsWith(`.${host}`)
}

/**
 * Cleans what was typed into a full https URL, or returns an error message.
 * Accepts "instagram.com/gabe" without the https://.
 */
export function normalizeLink(
  input: string
): { ok: true; url: string } | { ok: false; error: string } {
  const raw = input.trim()
  if (!raw) return { ok: false, error: "Paste a link first." }
  const withScheme = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
  let url: URL
  try {
    url = new URL(withScheme)
  } catch {
    return { ok: false, error: "That doesn't look like a link." }
  }
  if (!url.hostname.includes(".") || /\s/.test(raw))
    return { ok: false, error: "That doesn't look like a link." }
  const clean = url.toString().replace(/\/$/, "")
  if (clean.length > LINK_MAX)
    return { ok: false, error: `Links are ${LINK_MAX} characters max.` }
  return { ok: true, url: clean }
}

/** Recognises the site and the account name for one stored link. */
export function describeLink(link: string): LinkInfo {
  // Old Discord usernames (no URL) are stored as "Discord: name".
  if (link.startsWith("Discord: "))
    return {
      href: null,
      site: "discord",
      siteLabel: "Discord",
      name: link.slice("Discord: ".length),
    }
  let url: URL
  try {
    url = new URL(/^https?:\/\//i.test(link) ? link : `https://${link}`)
  } catch {
    return { href: null, site: "website", siteLabel: "Link", name: link }
  }
  const hostname = url.hostname.replace(/^www\.|^m\./, "").toLowerCase()
  const parts = url.pathname
    .split("/")
    .filter(Boolean)
    .map((p) => decodeURIComponent(p))
  const site = SITES.find((s) => s.hosts.some((h) => matches(hostname, h)))
  if (!site)
    return {
      href: url.toString(),
      site: "website",
      siteLabel: hostname,
      name: hostname + (parts.length ? `/${parts.join("/")}` : ""),
    }
  return {
    href: url.toString(),
    site: site.id,
    siteLabel: site.label,
    name: site.name?.(parts, url) ?? site.label,
  }
}

/**
 * Reads stored links: a list of URLs. Profiles saved before this kept a
 * platform → handle map; those are turned into URLs (a Discord username,
 * which has no URL, stays as plain text).
 */
export function readLinks(value: unknown): string[] {
  if (Array.isArray(value))
    return value.filter((v): v is string => typeof v === "string" && !!v)
  if (!value || typeof value !== "object") return []
  const old = value as Record<string, unknown>
  const base: Record<string, (h: string) => string> = {
    instagram: (h) => `https://instagram.com/${h}`,
    x: (h) => `https://x.com/${h}`,
    twitch: (h) => `https://twitch.tv/${h}`,
    youtube: (h) => `https://youtube.com/@${h}`,
    tiktok: (h) => `https://tiktok.com/@${h}`,
    website: (h) => (/^https?:\/\//i.test(h) ? h : `https://${h}`),
  }
  const links: string[] = []
  for (const [platform, handle] of Object.entries(old)) {
    if (typeof handle !== "string" || !handle) continue
    if (/^https?:\/\//i.test(handle)) links.push(handle)
    else if (base[platform])
      links.push(base[platform](handle.replace(/^@/, "")))
    else if (platform === "discord") links.push(`Discord: ${handle}`)
  }
  return links
}
