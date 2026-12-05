"use client"

// Calls Chronicon's own server routes as the signed-in user (ID token in the
// Authorization header). Throws an Error with the route's message.

import { appCheckHeaders } from "@/lib/app-check"
import { auth } from "@/lib/firebase"

export async function callApi<T = Record<string, unknown>>(
  path: string,
  body?: Record<string, unknown>
): Promise<T> {
  const user = auth.currentUser
  if (!user) throw new Error("Sign in first.")
  const response = await fetch(path, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${await user.getIdToken()}`,
      "Content-Type": "application/json",
      ...(await appCheckHeaders()),
    },
    body: JSON.stringify(body ?? {}),
  })
  const result = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(result.error ?? "Something went wrong.")
  return result as T
}

/**
 * Has the server check a dungeon's / character's / collective's name (and a
 * collective's description) and stamp it, which invites and party joins
 * need (documentation/moderation.md, "Always-clean fields").
 */
export function ensureNamesChecked(
  kind: "dungeons" | "characters" | "collectives",
  id: string
) {
  return callApi("/api/moderation/check-names", { kind, id })
}
