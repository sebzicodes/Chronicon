"use client"

import { useState, type FormEvent } from "react"
import { multiFactor, signOut, updateProfile, type User } from "firebase/auth"
import { doc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore"
import { HugeiconsIcon } from "@hugeicons/react"
import { Logout01Icon } from "@hugeicons/core-free-icons"

import { AppPage } from "@/components/app-page"
import { Field, OptionList } from "@/components/form-fields"
import { LinksEditor, SocialLinksList } from "@/components/social-links"
import { ProfileMeta } from "@/components/user-search"
import { BackupCodesPanel } from "@/components/backup-codes-panel"
import { DeleteAccount } from "@/components/delete-account"
import { ProfilePhotoPicker } from "@/components/profile-photo-picker"
import { CityInput } from "@/components/city-input"
import { Button } from "@/components/ui/button"
import { useProfile } from "@/hooks/use-profile"
import { createBackupCodes, useBackupCodesLeft } from "@/lib/backup-codes"
import { auth, db } from "@/lib/firebase"
import {
  isTwoFactorExempt,
  removeTotp,
  TOTP_FACTOR_ID,
  twoFactorErrorMessage,
} from "@/lib/two-factor"
import {
  BIO_MAX,
  CITY_MAX,
  EXPERIENCE_LEVELS,
  NAME_MAX,
  nameFor,
  normalizeUsername,
  parseTags,
  PROFILE_VISIBILITIES,
  saveProfileDetails,
  syncDirectory,
  USERNAME_MAX,
  validateProfile,
  validateUsername,
  type Experience,
  type Profile,
  type ProfileVisibility,
} from "@/lib/profile"

const inputClass =
  "w-full rounded-md border border-border bg-background px-3 text-base outline-none md:text-sm focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

export default function ProfilePage() {
  return (
    <AppPage back={{ href: "/dashboard", label: "Dashboard" }}>
      {(user) => <ProfileDashboard user={user} />}
    </AppPage>
  )
}

function ProfileDashboard({ user }: { user: User }) {
  const { loaded, profile, error } = useProfile(user.uid)
  const [editing, setEditing] = useState(false)

  const name = nameFor(user, profile ?? undefined)
  const memberSince = user.metadata.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null

  return (
    <>
      <section className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
        <ProfilePhotoPicker
          user={user}
          name={profile?.username || name}
          hasUsername={Boolean(profile?.username)}
        />
        <div className="min-w-0">
          <h1 className="font-heading text-3xl font-semibold tracking-tight break-words">
            {profile?.username ? `@${profile.username}` : name}
          </h1>
          <p className="mt-1 text-sm">
            {name}{" "}
            <span className="text-xs text-muted-foreground">
              (only you see your name; everyone else sees your @username)
            </span>
          </p>
          {profile ? (
            <div className="mt-1">
              <ProfileMeta entry={profile} />
            </div>
          ) : null}
          <p className="mt-1 text-sm break-all text-muted-foreground">
            {user.email}
          </p>
          {memberSince ? (
            <p className="mt-1 text-xs text-muted-foreground">
              Adventuring since {memberSince}
            </p>
          ) : null}
        </div>
      </section>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      {!loaded ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : editing ? (
        <ProfileForm
          user={user}
          name={name}
          profile={profile}
          onDone={() => setEditing(false)}
        />
      ) : (
        <section className="sec-section sec-top flex flex-col gap-6 rounded-xl border border-border bg-card p-6 text-card-foreground">
          <div>
            <h2 className="text-sm font-semibold">Bio</h2>
            {profile?.bio ? (
              <p className="mt-2 text-sm whitespace-pre-wrap">{profile.bio}</p>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">
                No bio yet. Tell your party who you are at the table.
              </p>
            )}
          </div>
          <div>
            <h2 className="text-sm font-semibold">Tags</h2>
            {profile?.tags.length ? (
              <ul className="mt-2 flex flex-wrap gap-2">
                {profile.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-full border border-border px-3 py-1 text-xs"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">
                No tags yet. Try &quot;DM&quot;, &quot;Rules lawyer&quot; or
                &quot;Weekend player&quot;.
              </p>
            )}
          </div>
          <div>
            <h2 className="text-sm font-semibold">Links</h2>
            {profile?.links.length ? (
              <div className="mt-2">
                <SocialLinksList links={profile.links} />
              </div>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">
                No links yet. Add your Discord, socials or website.
              </p>
            )}
          </div>
          <Button className="self-start" onClick={() => setEditing(true)}>
            Edit profile
          </Button>
        </section>
      )}

      {loaded ? (
        <PrivacyCard user={user} name={name} profile={profile} />
      ) : null}

      <TwoFactorCard user={user} />

      <DeleteAccount user={user} />

      <section className="border-t border-border pt-6">
        <Button variant="outline" onClick={() => signOut(auth)}>
          <HugeiconsIcon icon={Logout01Icon} data-icon="inline-start" />
          Sign out
        </Button>
      </section>
    </>
  )
}

function ProfileForm({
  user,
  name,
  profile,
  onDone,
}: {
  user: User
  name: string
  profile: Profile | null
  onDone: () => void
}) {
  const [displayName, setDisplayName] = useState(name)
  const [username, setUsername] = useState(profile?.username ?? "")
  const [experience, setExperience] = useState<Experience | null>(
    profile?.experience ?? null
  )
  const [city, setCity] = useState(profile?.city ?? "")
  const [bio, setBio] = useState(profile?.bio ?? "")
  const [tags, setTags] = useState((profile?.tags ?? []).join(", "))
  const [links, setLinks] = useState<string[]>(profile?.links ?? [])
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const next = {
      displayName: displayName.trim(),
      username: normalizeUsername(username),
      experience,
      city: city.trim(),
      visibility: profile?.visibility ?? ("private" as const),
      bio: bio.trim(),
      tags: parseTags(tags),
      links,
    }
    const problem = validateProfile(next) ?? validateUsername(next.username)
    if (problem) {
      setError(problem)
      return
    }

    setSaving(true)
    setError(null)
    try {
      // Profile, username claim and the public listing, together.
      await saveProfileDetails(user.uid, profile, next)
      // Keep the Auth name in step for anywhere that reads it directly.
      if (user.displayName !== next.displayName) {
        await updateProfile(user, { displayName: next.displayName })
      }
      onDone()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save profile.")
      setSaving(false)
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="sec-section sec-top flex flex-col gap-5 rounded-xl border border-border bg-card p-6 text-card-foreground"
    >
      <div className="flex flex-col gap-1.5">
        <label htmlFor="displayName" className="text-sm font-medium">
          Name{" "}
          <span className="font-normal text-muted-foreground">
            (only you see it)
          </span>
        </label>
        <input
          id="displayName"
          required
          maxLength={NAME_MAX}
          value={displayName}
          onChange={(event) => setDisplayName(event.target.value)}
          className={`${inputClass} h-9`}
        />
      </div>

      <Field
        label="Username"
        htmlFor="username"
        hint="Letters, numbers and underscores."
      >
        <div className="relative">
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted-foreground">
            @
          </span>
          <input
            id="username"
            required
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            maxLength={USERNAME_MAX}
            value={username}
            onChange={(event) =>
              setUsername(normalizeUsername(event.target.value))
            }
            className={`${inputClass} h-9 pl-7`}
          />
        </div>
      </Field>

      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">Experience with D&amp;D</span>
        <OptionList
          options={EXPERIENCE_LEVELS}
          selected={experience}
          onSelect={(id) => setExperience(id as Experience)}
        />
      </div>

      <Field label="City" htmlFor="city" hint="Optional.">
        <CityInput
          id="city"
          maxLength={CITY_MAX}
          value={city}
          onChange={setCity}
          placeholder="Start typing your city…"
        />
      </Field>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="bio" className="text-sm font-medium">
          Bio
        </label>
        <textarea
          id="bio"
          rows={5}
          maxLength={BIO_MAX}
          value={bio}
          onChange={(event) => setBio(event.target.value)}
          placeholder="What do you play? How long have you been rolling dice?"
          className={`${inputClass} py-2`}
        />
        <p className="text-xs text-muted-foreground">
          {bio.length}/{BIO_MAX}
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="tags" className="text-sm font-medium">
          Tags
        </label>
        <input
          id="tags"
          value={tags}
          onChange={(event) => setTags(event.target.value)}
          placeholder="DM, Rogue main, Weekend player"
          className={`${inputClass} h-9`}
        />
        <p className="text-xs text-muted-foreground">Separate with commas.</p>
      </div>

      <fieldset className="flex flex-col gap-3">
        <legend className="text-sm font-medium">Links</legend>
        <p className="-mt-1 text-xs text-muted-foreground">
          Optional. Paste any link (Instagram, Discord, YouTube, your website…)
          and it shows with that site&apos;s icon and your name there. Public
          profiles show them to everyone.
        </p>
        <LinksEditor links={links} onChange={setLinks} />
      </fieldset>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <div className="flex gap-2">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onDone}
          disabled={saving}
        >
          Cancel
        </Button>
      </div>
    </form>
  )
}

/**
 * Profile privacy. Public lists the profile in the searchable directory;
 * private removes it. Saves straight away.
 */
function PrivacyCard({
  user,
  name,
  profile,
}: {
  user: User
  name: string
  profile: Profile | null
}) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const current = profile?.visibility ?? "private"

  async function choose(visibility: ProfileVisibility) {
    if (visibility === current || saving) return
    setSaving(true)
    setError(null)
    const fields = {
      displayName: profile?.displayName || name,
      bio: profile?.bio ?? "",
      tags: profile?.tags ?? [],
    }
    const listed = {
      ...fields,
      username: profile?.username ?? "",
      experience: profile?.experience ?? null,
      city: profile?.city ?? "",
      links: profile?.links ?? [],
    }
    try {
      await setDoc(
        doc(db, "users", user.uid),
        profile
          ? { visibility }
          : { ...fields, visibility, createdAt: serverTimestamp() },
        { merge: true }
      )
      await syncDirectory(user.uid, { ...listed, visibility })
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="sec-section sec-top accent-indigo flex flex-col gap-4 rounded-xl border border-border bg-card p-6 text-card-foreground">
      <div>
        <h2 className="text-sm font-semibold">Profile privacy</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Choose whether other players can find you with Search on the Friends
          page.
        </p>
      </div>
      <OptionList
        options={PROFILE_VISIBILITIES}
        selected={current}
        onSelect={(id) => choose(id as ProfileVisibility)}
      />
      {profile?.ageBand === "13-17" ? (
        <TeenSettings user={user} profile={profile} onError={setError} />
      ) : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </section>
  )
}

/**
 * Under 18 (lib/age.ts): out of the Players list and messageable only by
 * friends unless they switch these on. Their city is never shown publicly
 * either way. See documentation/moderation.md, "Teen protections".
 */
function TeenSettings({
  user,
  profile,
  onError,
}: {
  user: User
  profile: Profile
  onError: (message: string | null) => void
}) {
  async function set(field: "directoryOptIn" | "openMessages", value: boolean) {
    onError(null)
    try {
      await updateDoc(doc(db, "users", user.uid), { [field]: value })
      if (field === "directoryOptIn")
        await syncDirectory(user.uid, { visibility: profile.visibility })
    } catch (err) {
      onError(err instanceof Error ? err.message : "Couldn't save.")
    }
  }
  return (
    <div className="flex flex-col gap-2 border-t border-border pt-3">
      <p className="text-xs text-muted-foreground">
        Because you&apos;re under 18, your city is never shown to others, and
        these are off unless you turn them on:
      </p>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={profile.directoryOptIn}
          onChange={(e) => set("directoryOptIn", e.target.checked)}
          className="size-4"
        />
        Show me in the Players list (needs a public profile)
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={profile.openMessages}
          onChange={(e) => set("openMessages", e.target.checked)}
          className="size-4"
        />
        Let anyone message or invite me (not just friends)
      </label>
    </div>
  )
}

/**
 * Two-factor status. "Set up a new authenticator" (new phone) removes the
 * current one; the app then sends them straight to setup, since 2FA is
 * required. Firebase asks for a recent sign in for this.
 */
function TwoFactorCard({ user }: { user: User }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const factor = multiFactor(user).enrolledFactors.find(
    (f) => f.factorId === TOTP_FACTOR_ID
  )
  const exempt = isTwoFactorExempt(user)

  return (
    <section className="sec-section sec-top accent-moss flex flex-col gap-3 rounded-xl border border-border bg-card p-6 text-card-foreground">
      <div>
        <h2 className="text-sm font-semibold">Two-factor authentication</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {factor
            ? `On: authenticator app, added ${new Date(
                factor.enrollmentTime
              ).toLocaleDateString(undefined, {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}. Every sign in asks for a code from it.`
            : exempt
              ? "Off for the dev test account (dev mode only)."
              : "Not set up yet."}
        </p>
      </div>
      {factor ? <BackupCodesRow user={user} /> : null}
      {factor ? (
        <Button
          variant="outline"
          className="self-start"
          disabled={busy}
          onClick={async () => {
            if (
              !window.confirm(
                "Set up a new authenticator? Your current one stops working, and you'll scan a new QR code right away."
              )
            )
              return
            setBusy(true)
            setError(null)
            try {
              await removeTotp(user)
              await user.reload()
              // The app now sends them to setup (2FA is required).
              window.location.assign("/security/setup?next=/profile")
            } catch (err) {
              setError(twoFactorErrorMessage(err))
              setBusy(false)
            }
          }}
        >
          {busy ? "Working…" : "Set up a new authenticator"}
        </Button>
      ) : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </section>
  )
}

/** Backup codes left, and Make new codes (the old ones stop working). */
function BackupCodesRow({ user }: { user: User }) {
  const left = useBackupCodesLeft(user.uid)
  const [codes, setCodes] = useState<string[] | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium">Backup codes</p>
          <p className="text-xs text-muted-foreground">
            {left === null
              ? "Loading…"
              : left === 0
                ? "None left. Make new ones so you can get in if you lose your phone."
                : `${left} unused. Each lets you in once if you lose your phone.`}
          </p>
        </div>
        <Button
          size="sm"
          variant={left === 0 ? "default" : "outline"}
          disabled={busy}
          onClick={async () => {
            if (
              left &&
              !window.confirm(
                "Make new backup codes? Your current ones will stop working."
              )
            )
              return
            setBusy(true)
            setError(null)
            try {
              setCodes(await createBackupCodes(user.uid))
            } catch (err) {
              setError(
                err instanceof Error ? err.message : "Couldn't make codes."
              )
            } finally {
              setBusy(false)
            }
          }}
        >
          {busy ? "Making…" : "Make new codes"}
        </Button>
      </div>
      {codes ? <BackupCodesPanel codes={codes} email={user.email} /> : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  )
}
