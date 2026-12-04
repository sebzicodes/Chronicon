import { ImageResponse } from "next/og"

// Home Screen icon (iPhone "Add to Home Screen", and the manifest).
export const size = { width: 180, height: 180 }
export const contentType = "image/png"

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #c2410c 0%, #7c2d12 100%)",
          color: "white",
          fontSize: 112,
          letterSpacing: -4,
          paddingBottom: 8,
        }}
      >
        Ch
      </div>
    ),
    size
  )
}
