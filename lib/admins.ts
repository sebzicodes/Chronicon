// Chronicon admins: who sees Support requests and can approve them (the
// server routes check this too). User ids aren't secret, so they live here.
export const ADMIN_UIDS = [
  "8tZd3Zk6zNY6VGsR0q9f5V1vnL22", // gabrieldavis1901@gmail.com
  "eaqnuoEDBOWd04H2LPtaTGdcbEo2", // gabrieldavis1801@gmail.com
  "HCHDP767sBb0sB49qSRsco1qrRJ3", // gabriel.sebzi.davis@gmail.com
]

export function isAdmin(uid: string | null | undefined) {
  return !!uid && ADMIN_UIDS.includes(uid)
}
