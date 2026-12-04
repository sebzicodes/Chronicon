// Chronicon admins: who sees Support requests and can approve them (the
// server routes check this too). User ids aren't secret, so they live here.
// gabrieldavis1901@gmail.com
export const ADMIN_UIDS = ["8tZd3Zk6zNY6VGsR0q9f5V1vnL22"]

export function isAdmin(uid: string | null | undefined) {
  return !!uid && ADMIN_UIDS.includes(uid)
}
