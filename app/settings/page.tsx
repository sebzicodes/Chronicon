"use client"

import Link from "next/link"
import { signOut, type User } from "firebase/auth"
import { useTheme } from "next-themes"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowRight01Icon,
  Logout01Icon,
  Moon02Icon,
  Sun03Icon,
  ComputerIcon,
} from "@hugeicons/core-free-icons"

import { AppPage, PageTitle } from "@/components/app-page"
import { NotificationsToggle } from "@/components/notifications-toggle"
import { BlockedList } from "@/components/block-button"
import { Button } from "@/components/ui/button"
import { accentClass, type Accent } from "@/lib/accents"
import { isAdmin } from "@/lib/admins"
import { auth } from "@/lib/firebase"
import { cn } from "@/lib/utils"

const THEMES = [
  { id: "system", label: "System", icon: ComputerIcon },
  { id: "light", label: "Light", icon: Sun03Icon },
  { id: "dark", label: "Dark", icon: Moon02Icon },
] as const

/**
 * App settings, opened from the gear that replaces the avatar on your own
 * profile: appearance, notifications, help, sign out. Profile details and
 * privacy stay on the profile page.
 */
export default function SettingsPage() {
  return (
    <AppPage back={{ href: "/profile", label: "Profile" }}>
      {(user) => <Settings user={user} />}
    </AppPage>
  )
}

function Card({
  title,
  accent,
  children,
}: {
  title: string
  /** Section color (lib/accents.ts); brand orange when omitted. */
  accent?: Accent
  children: React.ReactNode
}) {
  return (
    <section
      className={cn(
        "sec-section sec-top flex flex-col gap-4 rounded-xl border border-border bg-card p-6 text-card-foreground",
        accentClass(accent)
      )}
    >
      <h2 className="text-sm font-semibold">{title}</h2>
      {children}
    </section>
  )
}

function Settings({ user }: { user: User }) {
  const { theme, setTheme } = useTheme()
  const current = theme ?? "system"

  return (
    <>
      <PageTitle
        title="Settings"
        description="How Chronicon looks and behaves for you."
      />

      <Card title="Appearance" accent="arcane">
        <div
          role="radiogroup"
          aria-label="Theme"
          className="grid grid-cols-3 gap-1 rounded-lg border border-border p-1"
        >
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={current === t.id}
              onClick={() => setTheme(t.id)}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded-md px-2 py-2 text-sm transition-colors",
                current === t.id
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-muted"
              )}
            >
              <HugeiconsIcon icon={t.icon} className="size-4" />
              {t.label}
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          System follows your device. Tip: press D on a keyboard to switch.
        </p>
      </Card>

      <Card title="Notifications" accent="sky">
        <NotificationsToggle uid={user.uid} />
      </Card>

      <Card title="Help" accent="teal">
        <Link
          href="/tutorial"
          className="group flex items-center justify-between gap-2 text-sm"
        >
          <span>
            <span className="font-medium">Tutorial</span>
            <span className="block text-xs text-muted-foreground">
              How tabletop RPGs work, and how to use Chronicon.
            </span>
          </span>
          <HugeiconsIcon
            icon={ArrowRight01Icon}
            className="size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5"
          />
        </Link>
      </Card>

      {isAdmin(user.uid) ? (
        <Card title="Admin" accent="gold">
          <Link
            href="/admin/moderation"
            className="group flex items-center justify-between gap-2 text-sm"
          >
            <span>
              <span className="font-medium">Moderation</span>
              <span className="block text-xs text-muted-foreground">
                Reported and flagged things, the watch list and the audit log.
              </span>
            </span>
            <HugeiconsIcon
              icon={ArrowRight01Icon}
              className="size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5"
            />
          </Link>
          <Link
            href="/admin/support"
            className="group flex items-center justify-between gap-2 text-sm"
          >
            <span>
              <span className="font-medium">Support requests</span>
              <span className="block text-xs text-muted-foreground">
                People who can&apos;t get in: approve two-factor resets.
              </span>
            </span>
            <HugeiconsIcon
              icon={ArrowRight01Icon}
              className="size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        </Card>
      ) : null}

      <Card title="Blocked people" accent="rose">
        <p className="text-sm text-muted-foreground">
          They can&apos;t message, invite or friend-request you, or see your
          profile.
        </p>
        <BlockedList me={user.uid} />
      </Card>

      <Card title="Account">
        <p className="text-sm text-muted-foreground">
          Signed in as{" "}
          <span className="break-all text-foreground">{user.email}</span>. Your
          name, username, privacy and links are on your{" "}
          <Link href="/profile" className="underline">
            profile
          </Link>
          .
        </p>
        <Button
          variant="outline"
          className="self-start"
          onClick={() => signOut(auth)}
        >
          <HugeiconsIcon icon={Logout01Icon} data-icon="inline-start" />
          Sign out
        </Button>
      </Card>
    </>
  )
}
