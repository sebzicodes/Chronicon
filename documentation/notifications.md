# Message notifications

Opt-in, per device: the switch is on the Messaging Lounge (`/chat`) and in Settings (`components/notifications-toggle.tsx`). The choice is kept in `localStorage` (`chronicon:notify-messages:{uid}`), alongside the browser's own permission, since both are about this device.

## How it works now (no server)

- `components/message-notifier.tsx`, rendered by the app header on every signed-in page, watches the user's conversations (`useChats`). When a conversation gets a newer message from the other person, and it's not the one being viewed, it shows a notification: the sender's @username and a short preview. Tapping it opens that conversation.
- Notifications go through the service worker (`public/sw.js`, registered when the switch is turned on) because Android Chrome and iPhone Home Screen apps only allow `registration.showNotification`, not `new Notification()`. The service worker also handles the tap (`notificationclick`).
- **They only work while Chronicon is open** (in any tab, or in the background for a while). Nothing arrives once it's fully closed.
- **iPhone/iPad:** Safari only allows notifications for sites added to the Home Screen (iOS 16.4+). `app/manifest.ts` and `app/apple-icon.tsx` make Chronicon installable; the switch explains the steps when it's opened in plain Safari.

## Later: real push when the app is closed

Needs Firebase Cloud Messaging: save each device's FCM token (`getToken` with a VAPID key) to Firestore, and a server that sends a push when a message is written. The server can be a Cloud Function (Blaze plan) or a Vercel route using `firebase-admin` with a service account key in Vercel's environment variables. `public/sw.js` would then also handle `push` events.
