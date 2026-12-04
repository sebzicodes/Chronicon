"use client"

import { useRouter } from "next/navigation"
import { useState, type FormEvent } from "react"
import type { User } from "firebase/auth"

import { Field, inputClass, OptionList } from "@/components/form-fields"
import { CityInput } from "@/components/city-input"
import { Button } from "@/components/ui/button"
import { useProfile } from "@/hooks/use-profile"
import { useRequireAuth } from "@/hooks/use-require-auth"
import {
  CITY_MAX,
  EXPERIENCE_LEVELS,
  nameFor,
  normalizeUsername,
  PROFILE_VISIBILITIES,
  saveProfileDetails,
  USERNAME_MAX,
  validateUsername,
  type Experience,
  type Profile,
  type ProfileVisibility,
} from "@/lib/profile"

/**
 * The step between sign up and the dashboard: username, D&D experience,
 * city and profile privacy. The dashboard sends anyone without a username
 * here, so older accounts fill it in too.
 */
export default function WelcomePage() {
  const { user, loading } = useRequireAuth({ allowWithoutTwoFactor: true })
  if (loading || !user) return <Loading />
  return <WelcomeLoader user={user} />
}

function Loading() {
  return (
    <div className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">
      Loading…
    </div>
  )
}

function WelcomeLoader({ user }: { user: User }) {
  const { loaded, profile } = useProfile(user.uid)
  if (!loaded) return <Loading />
  return <WelcomeForm user={user} profile={profile} />
}

function WelcomeForm({
  user,
  profile,
}: {
  user: User
  profile: Profile | null
}) {
  const router = useRouter()
  const [username, setUsername] = useState(profile?.username ?? "")
  const [experience, setExperience] = useState<Experience | null>(
    profile?.experience ?? null
  )
  const [city, setCity] = useState(profile?.city ?? "")
  const [visibility, setVisibility] = useState<ProfileVisibility>(
    profile?.visibility ?? "private"
  )
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const handle = normalizeUsername(username)
    const problem =
      validateUsername(handle) ??
      (experience ? null : "Pick your experience with D&D.")
    if (problem) {
      setError(problem)
      return
    }
    setSaving(true)
    setError(null)
    try {
      await saveProfileDetails(user.uid, profile, {
        displayName: nameFor(user, profile ?? undefined),
        username: handle,
        experience,
        city: city.trim(),
        visibility,
      })
      // New and beginner players get the tutorial first.
      router.replace(
        experience === "new" || experience === "beginner"
          ? "/tutorial"
          : "/dashboard"
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save.")
      setSaving(false)
    }
  }

  return (
    <div className="flex min-h-svh justify-center px-4 py-10 sm:items-center sm:px-6">
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 text-card-foreground sm:p-8">
        <h1 className="font-heading text-xl font-semibold">
          Tell the table about you
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          A few details so your party can find you. You can change all of this
          later on your profile.
        </p>

        <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-6">
          <Field
            label="Username"
            htmlFor="username"
            hint="Letters, numbers and underscores. Friends can search for it."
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
                autoComplete="username"
                maxLength={USERNAME_MAX}
                value={username}
                onChange={(event) =>
                  setUsername(normalizeUsername(event.target.value))
                }
                className={`${inputClass} pl-7`}
              />
            </div>
          </Field>

          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">
              How much D&amp;D have you played?
            </span>
            <OptionList
              options={EXPERIENCE_LEVELS}
              selected={experience}
              onSelect={(id) => setExperience(id as Experience)}
            />
          </div>

          <Field
            label="City"
            htmlFor="city"
            hint="Optional. Helps players near you find a table."
          >
            <CityInput
              id="city"
              maxLength={CITY_MAX}
              value={city}
              onChange={setCity}
              placeholder="Start typing your city…"
            />
          </Field>

          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">Profile privacy</span>
            <OptionList
              options={PROFILE_VISIBILITIES}
              selected={visibility}
              onSelect={(id) => setVisibility(id as ProfileVisibility)}
            />
          </div>

          {error ? <p className="text-sm text-destructive">{error}</p> : null}

          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : "Continue to dashboard"}
          </Button>
        </form>
      </div>
    </div>
  )
}
