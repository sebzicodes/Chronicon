// Clears the emulator's demo-chronicon database (server tests write with
// firebase-admin, which doesn't go through rules-unit-testing's cleanup).
export async function clearEmulator() {
  const host = process.env.FIRESTORE_EMULATOR_HOST ?? "127.0.0.1:8080"
  await fetch(
    `http://${host}/emulator/v1/projects/demo-chronicon/databases/(default)/documents`,
    { method: "DELETE" }
  )
}
