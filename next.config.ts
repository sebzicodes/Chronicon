import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // The floating "N" dev badge (bottom-left) covered the wizards' Back
  // button on phones. Compile and runtime errors still show without it.
  devIndicators: false,
  // Dev-server only: let phones/other devices on the local network load the
  // dev server's JS (e.g. http://192.168.x.x:3000). Without this, pages from
  // a LAN IP render but don't hydrate, so buttons and forms do nothing.
  // *.trycloudflare.com: Cloudflare quick tunnel for previewing off-network.
  // 100.*.*.* / *.ts.net: Tailscale (private network between your devices).
  allowedDevOrigins: [
    "192.168.*.*",
    "10.*.*.*",
    "*.local",
    "*.trycloudflare.com",
    "100.*.*.*",
    "*.ts.net",
  ],
}

export default nextConfig
