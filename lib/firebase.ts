import { getApp, getApps, initializeApp } from "firebase/app"
import { getAuth } from "firebase/auth"
import { getFirestore } from "firebase/firestore"

import { firebaseConfig } from "@/lib/firebase-config"

export { firebaseConfig }

// getApps()/getApp() guard avoids "Firebase App named '[DEFAULT]' already
// exists" errors from Next.js hot-reloading this module during development.
const app = getApps().length ? getApp() : initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getFirestore(app)
export default app
