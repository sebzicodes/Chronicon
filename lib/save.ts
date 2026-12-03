// Firestore only resolves a write once the server confirms it. If the
// connection is blocked (ad blocker, VPN, flaky network, a long-idle tab)
// that never happens and the UI would wait forever, so creation flows race
// their writes against a timeout and tell the user what to do.
//
// Pair this with pre-generated doc ids (doc(collection(...)) + setDoc) so a
// retry after a timeout overwrites the same doc instead of duplicating it.

export const SAVE_TIMEOUT_MS = 15_000

export const SAVE_TIMEOUT_MESSAGE =
  "Couldn't reach the database. Check your connection (an ad blocker or VPN can block it), then try again. Trying again won't create a duplicate."

export class SaveTimeoutError extends Error {
  constructor() {
    super(SAVE_TIMEOUT_MESSAGE)
    this.name = "SaveTimeoutError"
  }
}

export function withTimeout<T>(promise: Promise<T>, ms = SAVE_TIMEOUT_MS) {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new SaveTimeoutError()), ms)
    promise.then(
      (value) => {
        clearTimeout(timer)
        resolve(value)
      },
      (err) => {
        clearTimeout(timer)
        reject(err)
      }
    )
  })
}
