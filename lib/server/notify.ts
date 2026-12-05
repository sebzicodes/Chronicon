// Alerts for the moderator (documentation/moderation.md, "Alerts"): a note
// in each admin's Chronicon inbox, plus a Discord message when
// DISCORD_WEBHOOK_URL is set (Server Settings → Integrations → Webhooks →
// New Webhook → Copy URL; add it to Vercel's environment variables). Off
// until then. Never throws: an alert failing mustn't fail the request.

import { FieldValue, type Firestore } from "firebase-admin/firestore"

import { ADMIN_UIDS } from "../admins.ts"

export async function notifyModerators(db: Firestore, text: string) {
  {
    await Promise.all(
      ADMIN_UIDS.map((uid) =>
        db
          .collection(`users/${uid}/inbox`)
          .add({
            type: "message",
            fromUid: "chronicon",
            fromName: "Chronicon moderation",
            text: text.slice(0, 1000),
            read: false,
            createdAt: FieldValue.serverTimestamp(),
          })
          .catch(() => {})
      )
    )
  }
  const webhook = process.env.DISCORD_WEBHOOK_URL
  if (webhook) {
    await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: text.slice(0, 1900) }),
    }).catch(() => {})
  }
}
