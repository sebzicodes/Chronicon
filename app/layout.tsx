import type { Metadata } from "next"
import { headers } from "next/headers"
import { Geist, Geist_Mono, JetBrains_Mono } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { cn } from "@/lib/utils"

const fontSans = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

const title = "Chronicon: archive your campaign"
const description =
  "Build your characters, build your dungeons, and keep a living record of every session. Chronicon is the memory of your D&D table."

/**
 * Link previews (the card shown when a Chronicon link is shared) need
 * absolute URLs, so the base comes from NEXT_PUBLIC_SITE_URL when set, or
 * else from the host the request came in on. That keeps previews working on
 * a Cloudflare tunnel or Tailscale address, not just localhost.
 */
export async function generateMetadata(): Promise<Metadata> {
  let base = process.env.NEXT_PUBLIC_SITE_URL
  if (!base) {
    const h = await headers()
    const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000"
    const proto =
      h.get("x-forwarded-proto") ??
      (host.startsWith("localhost") ? "http" : "https")
    base = `${proto}://${host}`
  }

  return {
    metadataBase: new URL(base),
    title: {
      default: "Chronicon — Your campaign, chronicled.",
      template: "%s · Chronicon",
    },
    description,
    applicationName: "Chronicon",
    openGraph: {
      type: "website",
      siteName: "Chronicon",
      title,
      description,
      url: "/",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  }
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontSans.variable,
        "font-mono",
        jetbrainsMono.variable
      )}
    >
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  )
}
