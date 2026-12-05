"use client"

// Browser side of the "listed" gate. Content is checked on the server (POST
// /api/moderation/publish); this just asks for it, and works out when a
// document needs checking again by fingerprinting it the same way the server
// does (lib/moderation/extract.ts).

import { callApi } from "@/lib/api"
import { fingerprintText, type ContentKind } from "@/lib/moderation/extract"
import type {
  PublishDecision,
  PublishableKind,
} from "@/lib/moderation/publishing"

export type PublishResponse = PublishDecision & { hiddenEntries: number }

/** Asks the server to check (and list) a document. Throws with a message. */
export function requestPublish(
  kind: PublishableKind,
  id: string,
  makePublic = false
): Promise<PublishResponse> {
  return callApi<PublishResponse>("/api/moderation/publish", {
    kind,
    id,
    makePublic,
  })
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
