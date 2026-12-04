// Message notifications, opt-in per device. They work while Chronicon is
// open (in any tab, or in the background for a while); notifications when
// it's fully closed would need server push (Firebase Cloud Messaging),
// which isn't set up. iPhones only allow them once Chronicon is added to
// the Home Screen. See documentation/notifications.md.

const PREF_KEY = (uid: string) => `chronicon:notify-messages:${uid}`

export type NotificationStatus =
  | "unsupported"
  /** iPhone/iPad in Safari: needs Add to Home Screen first. */
  | "needs-home-screen"
  | "denied"
  | "off"
  | "on"

function isIos() {
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  )
}

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}

/** Whether the user turned it on, on this device. */
export function notificationsWanted(uid: string) {
  try {
    return localStorage.getItem(PREF_KEY(uid)) === "on"
  } catch {
    return false
  }
}

function setWanted(uid: string, on: boolean) {
  try {
    if (on) localStorage.setItem(PREF_KEY(uid), "on")
    else localStorage.removeItem(PREF_KEY(uid))
  } catch {
    // Storage blocked (private mode): the switch just won't stick.
  }
}

export function notificationStatus(uid: string): NotificationStatus {
  if (typeof window === "undefined") return "unsupported"
  if (!("Notification" in window) || !("serviceWorker" in navigator)) {
    return isIos() && !isStandalone() ? "needs-home-screen" : "unsupported"
  }
  if (Notification.permission === "denied") return "denied"
  return Notification.permission === "granted" && notificationsWanted(uid)
    ? "on"
    : "off"
}

/** Asks the browser for permission (must run from a tap) and turns it on. */
export async function enableNotifications(uid: string) {
  await navigator.serviceWorker.register("/sw.js")
  const permission = await Notification.requestPermission()
  setWanted(uid, permission === "granted")
  return notificationStatus(uid)
}

export function disableNotifications(uid: string) {
  setWanted(uid, false)
  return notificationStatus(uid)
}

/** Shows one notification (through the service worker where possible). */
export async function showNotification(
  title: string,
  options: { body: string; url: string; tag: string }
) {
  const data = { url: options.url }
  const registration = await navigator.serviceWorker
    ?.getRegistration()
    .catch(() => undefined)
  if (registration) {
    await registration.showNotification(title, {
      body: options.body,
      tag: options.tag,
      data,
      icon: "/apple-icon",
    })
    return
  }
  // No service worker (e.g. desktop without one registered yet).
  const n = new Notification(title, { body: options.body, tag: options.tag })
  n.onclick = () => {
    window.focus()
    window.location.assign(options.url)
  }
}
