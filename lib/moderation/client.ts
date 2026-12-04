"use client"

// Browser side of the "listed" gate. Content is checked on the server (POST
// /api/moderation/publish); this just asks for it, and works out when a
// document needs checking again by fingerprinting it the same way the server
// does (lib/moderation/extract.ts).

import { auth } from "@/lib/firebase"
import { fingerprintText, type ContentKind } from "@/lib/moderation/extract"
import type {
  PublishDecision,
  PublishableKind,
} from "@/lib/moderation/publishing"

export type PublishResponse = PublishDecision & { hiddenEntries: number }

/** Asks the server to check (and list) a document. Throws with a message. */
export async function requestPublish(
  kind: PublishableKind,
  id: string,
  makePublic = false
): Promise<PublishResponse> {
  const user = auth.currentUser
  if (!user) throw new Error("Sign in first.")
  const response = await fetch("/api/moderation/publish", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${await user.getIdToken()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ kind, id, makePublic }),
  })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(body.error ?? "Couldn't check it.")
  return body as PublishResponse
}

/** SHA-256 (hex) of a document's checked text, as the server stores it. */
export async function contentHash(
  kind: ContentKind,
  doc: Record<string, unknown>
) {
  const bytes = new TextEncoder().encode(fingerprintText(kind, doc))
  const digest = await crypto.subtle.digest("SHA-256", bytes)
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
}
