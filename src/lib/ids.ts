import { randomBytes } from "node:crypto";

/**
 * Creates a collision-resistant identifier for a persisted record.
 * Timestamp-based IDs collide easily when two requests land in the same
 * millisecond, which corrupts lookups (appointments, notifications, etc.).
 */
export function createId(prefix: string): string {
  return `${prefix}-${randomBytes(12).toString("hex")}`;
}

const REFERRAL_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Creates a short, unambiguous referral code with a large keyspace. */
export function createReferralCode(fullName: string): string {
  const firstWord = fullName.trim().split(/\s+/)[0] || "U";
  const stem = firstWord.replace(/[^a-z0-9]/gi, "").toUpperCase().slice(0, 4) || "U";
  let suffix = "";
  for (const byte of randomBytes(8)) {
    suffix += REFERRAL_ALPHABET[byte % REFERRAL_ALPHABET.length];
  }
  return `${stem}${suffix}`;
}
