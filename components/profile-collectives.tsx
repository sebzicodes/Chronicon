"use client"

import Link from "next/link"

import { useProfileCollectives } from "@/hooks/use-collectives"

/**
 * On someone's profile: their public collectives and the ones you share
 * (marked Mutual; private ones only show when you're both in them).
 */
export function ProfileCollectives({ uid, me }: { uid: string; me: string }) {
  const list = useProfileCollectives(uid, me)
  if (!list || list.length === 0) return null
  return (
    <section className="sec-section sec-top accent-teal flex flex-col gap-3 rounded-xl border border-border bg-card p-6 text-card-foreground">
      <h2 className="text-sm font-semibold">Collectives</h2>
      <ul className="flex flex-wrap gap-2">
        {list.map(({ collective, mutual }) => (
          <li key={collective.id}>
            <Link
              href={`/collectives/${collective.id}`}
              className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-sm hover:bg-muted"
            >
              {collective.name}
              {mutual ? (
                <span className="rounded-full bg-primary/15 px-1.5 text-[10px] font-semibold tracking-wide uppercase">
                  Mutual
                </span>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
