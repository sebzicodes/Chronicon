# Policies: terms, privacy, community guidelines

Public pages: `/terms`, `/privacy`, `/community-guidelines` (plus
`/licenses` for the SRD 5.2 CC BY 4.0 attribution), linked from the landing
page footer and from each other (`components/legal-page.tsx`). Sign up
(`/start`) needs the "I'm 13 or older and I agree…" box ticked; the profile
records `termsVersion` (`lib/legal.ts` `TERMS_VERSION`) when it's created.

These are plain-language **drafts** written to match what the app actually
does (moderation, ages, data kept; see `documentation/moderation.md` and
`documentation/firestore-schema.md`). They aren't legal advice: have a
lawyer look before the public launch, and keep them in step when features
change (bump `TERMS_VERSION` and `LEGAL_UPDATED` for material changes).

## Still to do (owner)

1. **Contact address**: set `LEGAL_CONTACT_EMAIL` in `lib/legal.ts` (a
   dedicated address, not a personal one). Until then the pages say one
   will be listed before launch.
2. **DMCA agent**: register a designated agent with the US Copyright Office
   (copyright.gov/dmca-directory, online, a small fee, renew every 3
   years), then put the agent's name and address in `DMCA_AGENT`. Without
   it, the DMCA "safe harbor" for user uploads doesn't apply.
3. Review the wording with a lawyer before promoting the app publicly.
