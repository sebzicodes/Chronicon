import { linkHref, SOCIAL_PLATFORMS, type SocialLinks } from "@/lib/profile"

/** A profile's social links as chips; Discord (not linkable) as text. */
export function SocialLinksList({ links }: { links: SocialLinks }) {
  const entries = SOCIAL_PLATFORMS.flatMap((p) =>
    links[p.id] ? [{ ...p, handle: links[p.id]! }] : []
  )
  if (entries.length === 0) return null
  return (
    <ul className="flex flex-wrap gap-2">
      {entries.map((p) => {
        const href = linkHref(p.id, p.handle)
        const label = (
          <>
            <span className="font-medium">{p.label}</span>{" "}
            <span className="text-muted-foreground">
              {p.id === "website"
                ? p.handle.replace(/^https?:\/\//i, "")
                : p.id === "discord"
                  ? p.handle
                  : `@${p.handle}`}
            </span>
          </>
        )
        return (
          <li key={p.id}>
            {href ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="inline-flex max-w-full items-center rounded-full border border-border px-3 py-1 text-xs break-all hover:bg-muted"
              >
                {label}
              </a>
            ) : (
              <span className="inline-flex items-center rounded-full border border-border px-3 py-1 text-xs break-all">
                {label}
              </span>
            )}
          </li>
        )
      })}
    </ul>
  )
}
