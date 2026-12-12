/**
 * The backend accepts only Lorenzo's known Mentra sign-ins. A verified token
 * for anyone else is rejected before a gloss, transcript, or tape write.
 */
const LORENZO_USER_IDS = new Set([
  "loriamistadi75@gmail.com",
  "mu_01M2JJVEVTR0DJJD5Z6AN3GTM2",
  "mu_01M39K8SBXZ038VZCEXS5WYS3D",
])

export function linkLingoAllowed(userId: string | undefined): boolean {
  return typeof userId === "string" && LORENZO_USER_IDS.has(userId)
}
