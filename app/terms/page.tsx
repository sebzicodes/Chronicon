import type { Metadata } from "next"
import Link from "next/link"

import { Contact, LegalPage } from "@/components/legal-page"
import { DMCA_AGENT } from "@/lib/legal"

export const metadata: Metadata = {
  title: "Terms of service · Chronicon",
}

/** Terms of service (plain-language draft; see documentation/policies.md). */
export default function TermsPage() {
  return (
    <LegalPage title="Terms of service">
      <p>
        These terms are the agreement between you and Chronicon when you use the
        app. By creating an account you agree to them, to the{" "}
        <Link href="/community-guidelines" className="underline">
          community guidelines
        </Link>{" "}
        and to the{" "}
        <Link href="/privacy" className="underline">
          privacy policy
        </Link>
        .
      </p>

      <section>
        <h2>Who can use Chronicon</h2>
        <p>
          You must be at least 13. If you&apos;re under 18, you need your parent
          or guardian&apos;s permission. One person per account; keep your
          password and authenticator to yourself.
        </p>
      </section>

      <section>
        <h2>What you make is yours</h2>
        <p>
          You keep the rights to the characters, dungeons, lore and everything
          else you create. To run the app we need permission to store it, show
          it to the people you share it with, and (when you make something
          Public) show it to everyone and let them save their own copy to use in
          their games. You give us that permission, for as long as the content
          is on Chronicon, by posting it. Only post things you have the right to
          share.
        </p>
      </section>

      <section>
        <h2>Following the rules</h2>
        <p>
          Content must follow the community guidelines. Public content is
          checked automatically and can be reported. We may hide or remove
          content, give strikes, or suspend or close accounts that break the
          rules, and we report child sexual abuse material to the National
          Center for Missing &amp; Exploited Children as the law requires.
        </p>
      </section>

      <section>
        <h2>Copyright complaints (DMCA)</h2>
        <p>
          If you believe something on Chronicon infringes your copyright, send a
          notice to <Contact /> with: your contact details; the work you&apos;re
          protecting; the link to the content on Chronicon; a statement that you
          believe in good faith the use isn&apos;t authorized; a statement,
          under penalty of perjury, that your notice is accurate and you&apos;re
          the owner or allowed to act for them; and your signature.
          {DMCA_AGENT ? ` Our designated agent: ${DMCA_AGENT}.` : ""} If your
          content was removed by mistake, you can send a counter-notice to the
          same address. Accounts that repeatedly infringe are closed.
        </p>
      </section>

      <section>
        <h2>Game rules</h2>
        <p>
          Strict mode uses the System Reference Document 5.2 under the Creative
          Commons Attribution 4.0 license; see{" "}
          <Link href="/licenses" className="underline">
            licenses
          </Link>
          . Chronicon isn&apos;t affiliated with Wizards of the Coast.
        </p>
      </section>

      <section>
        <h2>The app itself</h2>
        <p>
          Chronicon is provided as it is, and it&apos;s still early: features
          change, things break, and we can&apos;t promise it&apos;ll always be
          available or that nothing is ever lost. To the extent the law allows,
          we aren&apos;t liable for indirect losses from using it. You can
          delete your account at any time from your profile.
        </p>
      </section>

      <section>
        <h2>Changes and contact</h2>
        <p>
          If these terms change in an important way, we&apos;ll tell you in the
          app. Questions or notices: <Contact />.
        </p>
      </section>
    </LegalPage>
  )
}
