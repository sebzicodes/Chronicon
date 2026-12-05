import "server-only"

import { cert, getApp, getApps, initializeApp } from "firebase-admin/app"
import { getAppCheck } from "firebase-admin/app-check"
import { getAuth } from "firebase-admin/auth"
import { getFirestore } from "firebase-admin/firestore"

/**
 * Firebase Admin for server routes, signed in as the project's service
 * account. Its key is a secret: the whole JSON key file goes in the
 * FIREBASE_SERVICE_ACCOUNT environment variable (.env.local for dev, Vercel
 * project settings for the live site), never in the repo. Returns null when
 * it isn't set, so routes can say so instead of crashing.
 */
export function getAdmin() {
  const json = process.env.FIREBASE_SERVICE_ACCOUNT
  if (!json) return null
  const app = getApps().length
    ? getApp()
    : initializeApp({ credential: cert(JSON.parse(json)) })
  return {
    auth: getAuth(app),
    db: getFirestore(app),
    appCheck: getAppCheck(app),
  }
}
