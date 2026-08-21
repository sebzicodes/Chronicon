import { getApp, getApps, initializeApp } from "firebase/app"
import { getAuth } from "firebase/auth"
import { getFirestore } from "firebase/firestore"

// Firebase web config isn't a secret — it identifies the project, it doesn't
// authenticate as it. Access is controlled by Firebase security rules (and
// API key restrictions in the console), not by hiding these values, so
// they're fine to commit directly rather than routing through env vars.
const firebaseConfig = {
  apiKey: "AIzaSyCX4p4zAFZJVzu8g7LRwofHooslD91GIWw",
  authDomain: "chronicon-1cccd.firebaseapp.com",
  projectId: "chronicon-1cccd",
  storageBucket: "chronicon-1cccd.firebasestorage.app",
  messagingSenderId: "805087722423",
  appId: "1:805087722423:web:e2bcc3e41b8d44a67c8632",
  measurementId: "G-62339FMFSM",
}

// getApps()/getApp() guard avoids "Firebase App named '[DEFAULT]' already
// exists" errors from Next.js hot-reloading this module during development.
const app = getApps().length ? getApp() : initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getFirestore(app)
export default app
