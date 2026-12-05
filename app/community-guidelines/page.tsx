import type { Metadata } from "next"
import Link from "next/link"

import { LegalPage } from "@/components/legal-page"

export const metadata: Metadata = {
  title: "Community guidelines · Chronicon",
}

/** Plain-language rules, especially what can and can't be Public. */
export default function CommunityGuidelinesPage() {
  return (
    <LegalPage title="Community guidelines">
      <p>
        Chronicon is for telling stories together. Dark themes are part of
        tabletop games: villains, war, horror, loss. These guidelines are about
        keeping the people at the table, and anyone browsing, safe and welcome.
      </p>

      <section>
        <h2>Private, Link and Public</h2>
        <p>Everything you make has a privacy setting:</p>
        <ul>
          <li>
            <b>Private</b>: only you (and, for a dungeon, the players in it).
          </li>
          <li>
            <b>Link</b>: anyone you give the link to. It isn&apos;t listed
            anywhere.
          </li>
          <li>
            <b>Public</b>: anyone can find it in Browse and the Player-made
            sections.
          </li>
        </ul>
        <p>
          <b>Public content must be fine for teenagers (PG-13).</b> Before
          anything goes public it&apos;s checked automatically. Explicit sexual
          words keep it out of public view; it can still be Private or shared by
          Link. Mark adult themes as <b>Mature</b>: Mature things can be Private
          or Link, but not Public, and are never shown to players under 18.
        </p>
        <p>
          Some things are seen by others whatever the setting, so they must
          always be clean: your username, your public profile (bio, tags,
          links), collective names and descriptions, and the names of dungeons
          and characters you invite people to.
        </p>
      </section>

      <section>
        <h2>Never allowed, anywhere</h2>
        <ul>
          <li>
            Sexual content involving anyone under 18, real or fictional. We
            report it to the authorities.
          </li>
          <li>
            Hate: slurs, or attacking people for their race, ethnicity,
            religion, gender, sexuality, disability or similar.
          </li>
          <li>
            Harassment, bullying, threats, or sharing someone&apos;s private
            information.
          </li>
          <li>Spam, scams, or pretending to be someone else.</li>
          <li>
            Sharing other people&apos;s copyrighted work (books, art, official
            rulebooks) without permission.
          </li>
        </ul>
      </section>

      <section>
        <h2>Under 18</h2>
        <p>
          You must be 13 or older to use Chronicon. Players under 18 get extra
          protection: their city is never shown, they&apos;re not in the Players
          list unless they choose to be, only friends can message or invite them
          unless they choose otherwise, and they never see Mature content.
        </p>
      </section>

      <section>
        <h2>If something&apos;s wrong</h2>
        <p>
          Use <b>Report</b> on the thing itself (public content, profiles,
          profile pictures, collective posts and chat messages all have it).
          When several people report something, or anyone reports a child&apos;s
          safety, it&apos;s hidden until a moderator looks at it. You can also{" "}
          <b>block</b> anyone from their profile or your chat: they can&apos;t
          message, invite or friend-request you any more.
        </p>
        <p>
          Breaking these rules can get content removed, a strike on your account
          (three strikes and you can&apos;t publish publicly), or your account
          suspended. See the <Link href="/terms">terms</Link> for the details.
        </p>
      </section>
    </LegalPage>
  )
}
