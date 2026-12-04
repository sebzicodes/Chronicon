// Profile pictures, stored without Firebase Storage (which needs the paid
// plan): the photo is cropped to a square and shrunk to 256×256 JPEG in the
// browser, then saved as a data URL in the public handles/{uid} doc next to
// the username, so it loads wherever the person's @username does.
// Limits mirrored in firestore.rules.

import { deleteField, doc, setDoc, updateDoc } from "firebase/firestore"

import { db } from "@/lib/firebase"

const SIZE = 256
/** Stored data URL limit (also in firestore.rules). */
export const PHOTO_MAX_CHARS = 150_000

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error("That file isn't a picture this browser can open."))
    }
    img.src = url
  })
}

/** Center-crops to a square and returns a small JPEG data URL. */
export async function photoToDataUrl(file: File) {
  if (!file.type.startsWith("image/"))
    throw new Error("Choose a picture (JPEG, PNG, HEIC…).")
  const img = await loadImage(file)
  const side = Math.min(img.naturalWidth, img.naturalHeight)
  const canvas = document.createElement("canvas")
  canvas.width = SIZE
  canvas.height = SIZE
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Couldn't process the picture.")
  ctx.drawImage(
    img,
    (img.naturalWidth - side) / 2,
    (img.naturalHeight - side) / 2,
    side,
    side,
    0,
    0,
    SIZE,
    SIZE
  )
  for (const quality of [0.85, 0.7, 0.55, 0.4]) {
    const url = canvas.toDataURL("image/jpeg", quality)
    if (url.length <= PHOTO_MAX_CHARS) return url
  }
  throw new Error("That picture is too detailed to save. Try another one.")
}

export function setProfilePhoto(uid: string, photo: string) {
  return setDoc(doc(db, "handles", uid), { photo }, { merge: true })
}

export function removeProfilePhoto(uid: string) {
  return updateDoc(doc(db, "handles", uid), { photo: deleteField() })
}
