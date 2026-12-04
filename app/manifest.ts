import type { MetadataRoute } from "next"

/**
 * Web app manifest: lets people add Chronicon to their Home Screen, which
 * iPhones require before a website may show notifications.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Chronicon",
    short_name: "Chronicon",
    description: "Archive your campaign.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#0b0d10",
    theme_color: "#0b0d10",
    icons: [
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
      { src: "/favicon.ico", sizes: "any", type: "image/x-icon" },
    ],
  }
}
