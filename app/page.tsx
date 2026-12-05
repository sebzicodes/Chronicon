import Image from "next/image"
import Link from "next/link"

import heroBackground from "@/public/images/hero-background.jpg"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const features = [
  {
    title: "Character creation",
    audience: "Players",
    body: "Every hero starts somewhere. Build a character that's ready for anything the table throws at them, and keep them close at hand session after session.",
  },
  {
    title: "Dungeon creation",
    audience: "DMs",
    body: "Every legend needs a world to live in. Design the dungeons, encounters, and campaigns your players will talk about for years.",
  },
  {
    title: "Voice-to-text session logs",
    audience: "Both",
    body: "Nobody remembers the third side quest six sessions later. Just talk — Chronicon keeps the record, so the story never gets lost.",
  },
  {
    title: "Player stat tracking",
    audience: "Players",
    body: "Watch your character grow. See the journey from level 1 to legend, tracked automatically.",
  },
  {
    title: "Interactive map",
    audience: "Both",
    body: "DMs see the whole board — every NPC and player position, always. Players see it through fog of war, revealed only as their character actually discovers it.",
  },
  {
    title: "Virtual dice roller",
    audience: "Exploring",
    body: "Skip the fumbling for dice — roll right where you're already tracking the story.",
  },
] as const

export default function Page() {
  return (
    <div className="relative flex min-h-svh flex-col">
      {/* Header sits on top of the hero's background image */}
      <header className="absolute inset-x-0 top-0 z-10 text-white">
        <div className="mx-auto flex w-full max-w-5xl items-center px-6 py-8">
          <span className="font-heading text-lg font-semibold tracking-tight">
            Chronicon
          </span>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero: full-bleed background image */}
        <div className="relative isolate overflow-hidden text-white">
          {/* Decorative image, so alt="" keeps screen readers from announcing it */}
          <Image
            src={heroBackground}
            alt=""
            fill
            preload
            placeholder="blur"
            sizes="100vw"
            className="-z-20 object-cover"
          />
          {/* Dark scrim so the white text stays readable over the busy image */}
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-gradient-to-b from-black/70 via-black/60 to-black/80"
          />

          <section className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-6 pt-36 pb-20 text-center sm:pt-44 sm:pb-28">
            <span className="rounded-full border border-white/30 bg-black/40 px-3 py-1 text-xs font-medium text-white/90 backdrop-blur-sm">
              In development
            </span>
            <h1 className="font-heading text-4xl font-semibold tracking-tight text-balance drop-shadow-md sm:text-6xl">
              Your campaign, chronicled.
            </h1>
            <p className="max-w-xl text-base text-balance text-white/90 drop-shadow sm:text-lg">
              Chronicon helps Dungeon Masters build their worlds and players
              build their legends — with characters, dungeons, and session logs
              all kept in one place.
            </p>
            <Link
              href="/start"
              className={cn(buttonVariants({ size: "lg" }), "mt-2")}
            >
              Start your adventure
            </Link>
            <p className="text-xs text-white/80">
              Chronicon is still being forged — this page is a preview of
              what&apos;s coming.
            </p>
          </section>
        </div>

        {/* Problem */}
        <section className="border-t border-border bg-muted/30">
          <div className="mx-auto max-w-2xl px-6 py-20 text-center sm:py-24">
            <h2 className="font-heading text-2xl font-semibold text-balance sm:text-3xl">
              Every table has had this moment.
            </h2>
            <p className="mt-4 text-muted-foreground">
              It&apos;s session eight, and someone asks what happened to the
              amulet from session two. Nobody remembers. The DM&apos;s notes are
              scattered across three notebooks and a Discord channel.
              Everyone&apos;s stats live in different apps, or nowhere at all.
              The campaign is incredible — it&apos;s just being held together by
              memory and sticky notes.
            </p>
            <p className="mt-6 font-medium">
              Chronicon exists so the story doesn&apos;t depend on someone
              remembering to write it down.
            </p>
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto max-w-5xl px-6 py-20 sm:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-heading text-2xl font-semibold text-balance sm:text-3xl">
              Everything your table needs, in one place
            </h2>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-xl border border-border bg-card p-6 text-card-foreground"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-heading text-base font-semibold">
                    {feature.title}
                  </h3>
                  <span className="shrink-0 rounded-full border border-border px-2 py-0.5 text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                    {feature.audience}
                  </span>
                </div>
                <p className="mt-3 text-sm text-muted-foreground">
                  {feature.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Built for DMs and players */}
        <section className="border-t border-border bg-muted/30">
          <div className="mx-auto grid max-w-5xl gap-10 px-6 py-20 sm:grid-cols-2 sm:py-24">
            <div>
              <h3 className="font-heading text-xl font-semibold">
                For Dungeon Masters
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
                <li>
                  A real toolset for building worlds — dungeons and campaigns
                  built in a system made for it.
                </li>
                <li>
                  Continuity across long campaigns, so plot threads don&apos;t
                  get dropped just because nobody wrote them down.
                </li>
                <li>
                  Less administrative overhead, more time actually running the
                  game.
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-heading text-xl font-semibold">
                For Players
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
                <li>
                  A character that&apos;s actually easy to manage, without
                  juggling paper sheets or disconnected apps.
                </li>
                <li>
                  Visible growth — a clear record of how your character has
                  changed over the life of a campaign.
                </li>
                <li>
                  Freedom from being the scribe — just talk, and Chronicon keeps
                  the record.
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="mx-auto max-w-2xl px-6 py-20 text-center sm:py-24">
          <h2 className="font-heading text-2xl font-semibold text-balance sm:text-3xl">
            Ready when you are.
          </h2>
          <p className="mt-3 text-muted-foreground">
            Chronicon is early — but the adventure starts the same way it always
            has.
          </p>
          <Link
            href="/start"
            className={cn(buttonVariants({ size: "lg" }), "mt-6")}
          >
            Start your adventure
          </Link>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-2 px-6 py-10 text-center text-xs text-muted-foreground sm:flex-row sm:justify-between sm:text-left">
          <p>Chronicon — every roll, every choice, chronicled.</p>
          <p>
            &copy; {new Date().getFullYear()} Chronicon. (Press <kbd>d</kbd> to
            toggle theme) ·{" "}
            <Link href="/terms" className="underline">
              Terms
            </Link>{" "}
            ·{" "}
            <Link href="/privacy" className="underline">
              Privacy
            </Link>{" "}
            ·{" "}
            <Link href="/community-guidelines" className="underline">
              Guidelines
            </Link>{" "}
            ·{" "}
            <Link href="/licenses" className="underline">
              Licenses
            </Link>
          </p>
        </div>
      </footer>
    </div>
  )
}
