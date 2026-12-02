"use client"

import {
  BubbleChatIcon,
  Search01Icon,
  Share08Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons"

import { AppPage, PageTitle } from "@/components/app-page"
import { SectionCard } from "@/components/section-card"

const features = [
  {
    title: "Friends list",
    body: "Everyone you adventure with, in one list.",
    icon: UserGroupIcon,
  },
  {
    title: "Search",
    body: "Find other players and DMs by name.",
    icon: Search01Icon,
  },
  {
    title: "Chat",
    body: "Talk with your party between sessions.",
    icon: BubbleChatIcon,
  },
  {
    title: "Share",
    body: "Send characters, items and lore to your friends.",
    icon: Share08Icon,
  },
] as const

/** Friends dashboard. Each feature is a placeholder for now. */
export default function FriendsPage() {
  return (
    <AppPage back={{ href: "/dashboard", label: "Dashboard" }}>
      {() => (
        <>
          <PageTitle
            title="Friends"
            description="Your party, your table, your people."
          />
          <section className="grid gap-4 sm:grid-cols-2">
            {features.map((feature) => (
              <SectionCard key={feature.title} {...feature} />
            ))}
          </section>
        </>
      )}
    </AppPage>
  )
}
