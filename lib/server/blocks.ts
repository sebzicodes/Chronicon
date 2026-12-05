// Blocking (documentation/moderation.md, "Blocking"): blocks/{blocker}_{blocked},
// written only here. firestore.rules then stop the blocked person messaging,
// inviting or friend-requesting the blocker, and opening their profile;
// blocking also ends any friendship between them. Relative imports.

import { FieldValue, type Firestore } from "firebase-admin/firestore"

export async function setBlocked(
  db: Firestore,
  blocker: string,
  blocked: string,
  block: boolean
) {
  const ref = db.doc(`blocks/${blocker}_${blocked}`)
  const directory = db.doc(`directory/${blocker}`)
  const listing = await directory.get()
  if (block) {
    await ref.set({ blocker, blocked, createdAt: FieldValue.serverTimestamp() })
    const pair = [blocker, blocked].sort().join("_")
    await db.doc(`friendships/${pair}`).delete()
    // The blocker's public listing hides itself from them too.
    if (listing.exists)
      await directory.update({ hiddenFrom: FieldValue.arrayUnion(blocked) })
  } else {
    await ref.delete()
    if (listing.exists)
      await directory.update({ hiddenFrom: FieldValue.arrayRemove(blocked) })
  }
}

/** Everyone `uid` has blocked (for their directory listing's hiddenFrom). */
export async function blockedBy(db: Firestore, uid: string) {
  const snap = await db.collection("blocks").where("blocker", "==", uid).get()
  return snap.docs.map((d) => String(d.get("blocked")))
}
