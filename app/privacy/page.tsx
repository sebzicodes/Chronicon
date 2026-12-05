import type { Metadata } from "next"

import { Contact, LegalPage } from "@/components/legal-page"

export const metadata: Metadata = {
  title: "Privacy policy · Chronicon",
}

/**
 * Privacy policy (plain-language draft; see documentation/policies.md). Keep
 * it matching what the app actually stores (documentation/firestore-schema.md).
 */
export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy">
      <p>
        This explains what Chronicon keeps about you, who can see it, and how to
        get rid of it. We don&apos;t sell your data or show ads.
      </p>

      <section>
        <h2>What we keep</h2>
        <ul>
          <li>
            <b>Your account</b>: email address, password (handled by Google
            Firebase; we never see it), and the authenticator you set up for
            two-factor sign in, plus your backup codes as scrambled hashes.
          </li>
          <li>
            <b>Your profile</b>: your name (only you see it), your @username,
            D&amp;D experience, and anything you add: city, bio, tags, links and
            a profile picture.
          </li>
          <li>
            <b>Your age band</b>: whether you&apos;re 13–17 or 18+. We ask your
            date of birth once to work that out and don&apos;t keep it.
          </li>
          <li>
            <b>What you make and send</b>: characters, dungeons, items, maps,
            lore, collective posts, messages, friend lists, invites, and reports
            and blocks you make.
          </li>
          <li>
            <b>Safety records</b>: reports about content, moderation results,
            strikes and suspensions, and an audit log of moderator actions.
          </li>
          <li>
            <b>On your device</b>: small settings like light or dark mode, which
            sections you had open, and which authenticator app you use.
          </li>
        </ul>
      </section>

      <section>
        <h2>Who sees it</h2>
        <p>
          Your name, email and age band are never shown to others. Everyone sees
          you as your @username. Your profile details are shown only if you make
          your profile public, and if you&apos;re under 18 your city is never
          shown. Things you make follow their privacy setting (Private, Link or
          Public). Messages are seen by you and the person you send them to, and
          by a moderator if someone reports them.
        </p>
      </section>

      <section>
        <h2>Services we use</h2>
        <ul>
          <li>
            <b>Google Firebase</b> stores your account and data.
          </li>
          <li>
            <b>Vercel</b> hosts the website.
          </li>
          <li>
            <b>Open-Meteo</b> suggests cities as you type one (only the text you
            type is sent).
          </li>
          <li>
            <b>Google reCAPTCHA</b>, if switched on, checks that sign-ups and
            requests come from a real browser.
          </li>
        </ul>
      </section>

      <section>
        <h2>Children</h2>
        <p>
          Chronicon isn&apos;t for anyone under 13. If someone under 13 tries to
          sign up we keep nothing, and if we learn an account belongs to someone
          under 13 we delete it. Parents can contact us at <Contact />.
        </p>
      </section>

      <section>
        <h2>Your choices</h2>
        <ul>
          <li>Change your profile and privacy settings any time.</li>
          <li>
            Delete your account from your profile: it deletes your profile,
            everything you&apos;ve made, and your sign in. Copies other people
            saved of your public things are theirs and stay.
          </li>
          <li>
            Ask for a copy of your data, or anything else about your privacy, at{" "}
            <Contact />.
          </li>
        </ul>
        <p>
          We keep reports and moderation records after an account is deleted
          when we need them for safety, and we keep evidence of child sexual
          abuse material as the law requires.
        </p>
      </section>
    </LegalPage>
  )
}
