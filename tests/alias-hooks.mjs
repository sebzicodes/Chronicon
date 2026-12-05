// Lets Node's test runner resolve the app's "@/…" imports to .ts files.
import { existsSync } from "node:fs"
import { pathToFileURL } from "node:url"

const root = new URL("../", import.meta.url)

export async function resolve(specifier, context, next) {
  if (specifier.startsWith("@/")) {
    const base = new URL(specifier.slice(2), root)
    for (const ext of [".ts", "/index.ts"]) {
      const file = new URL(base.href + ext)
      if (existsSync(file))
        return next(pathToFileURL(file.pathname).href, context)
    }
  }
  return next(specifier, context)
}
