/**
 * Keys the HMAC that hides client addresses and contact details in attempt limits.
 * BETTER_AUTH_SECRET is the name hosts used before member sign-in was removed.
 */
export function formHashSecret() {
  return process.env.FORM_HASH_SECRET || process.env.BETTER_AUTH_SECRET;
}
