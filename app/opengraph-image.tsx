import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { ImageResponse } from "next/og"

// The preview card messaging apps and social sites show when a Chronicon
// link is shared (og:image; Twitter/X falls back to it too). Generated once
// at build time from the landing page's hero image.

export const alt = "Chronicon: archive your campaign"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default async function Image() {
  const hero = await readFile(
    join(process.cwd(), "public/images/hero-background.jpg")
  )
  const heroSrc = `data:image/jpeg;base64,${hero.toString("base64")}`

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        backgroundColor: "#0b0d10",
        color: "white",
      }}
    >
      <img
        src={heroSrc}
        alt=""
        width={1200}
        height={630}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          display: "flex",
          backgroundImage:
            "linear-gradient(90deg, rgba(5,6,8,0.94) 0%, rgba(5,6,8,0.82) 60%, rgba(5,6,8,0.45) 100%)",
        }}
      />
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 88px",
          width: "100%",
          height: "100%",
        }}
      >
        <div
          style={{
            fontSize: 30,
            letterSpacing: 6,
            textTransform: "uppercase",
            color: "rgba(255,255,255,0.7)",
          }}
        >
          For D&amp;D players and DMs
        </div>
        <div
          style={{
            marginTop: 12,
            fontSize: 128,
            fontWeight: 700,
            letterSpacing: -3,
            lineHeight: 1,
          }}
        >
          Chronicon
        </div>
        <div style={{ marginTop: 24, fontSize: 56, lineHeight: 1.15 }}>
          Archive your campaign.
        </div>
        <div
          style={{
            marginTop: 28,
            fontSize: 30,
            maxWidth: 760,
            lineHeight: 1.35,
            color: "rgba(255,255,255,0.8)",
          }}
        >
          Characters, dungeons and every session&apos;s story, kept in one place
          so your table never loses the plot.
        </div>
      </div>
    </div>,
    size
  )
}
