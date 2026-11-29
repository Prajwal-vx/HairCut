import { createHash, timingSafeEqual } from "crypto";
import type { SalonDatabase } from "./types";

export function isValidRequestOrigin(
  origin: string | null,
  host: string | null,
  environment: string | undefined,
  configuredOrigin: string | undefined = process.env.APP_ORIGIN,
): boolean {
  if (!origin || !host) return false;
  try {
    const parsedOrigin = new URL(origin);
    if (parsedOrigin.username || parsedOrigin.password || parsedOrigin.pathname !== "/" || parsedOrigin.search || parsedOrigin.hash) return false;
    if (environment === "production" && parsedOrigin.protocol !== "https:") return false;
    if (configuredOrigin) return parsedOrigin.origin === new URL(configuredOrigin).origin;
    return parsedOrigin.host.toLowerCase() === host.toLowerCase();
  } catch {
    return false;
  }
}

/** Constant-time comparison for secrets (hashed first so lengths cannot leak). */
export function safeEqual(a: string | null | undefined, b: string | null | undefined): boolean {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const left = createHash("sha256").update(a).digest();
  const right = createHash("sha256").update(b).digest();
  return timingSafeEqual(left, right);
}

/** Canonicalizes a login identifier so equivalent phone spellings share a rate-limit bucket. */
export function normalizeLoginIdentifier(identifier: string): string {
  const clean = identifier.trim().toLowerCase();
  if (!clean) return "";
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return `email:${clean}`;
  if (/[a-z@]/i.test(clean)) return `invalid:${createHash("sha256").update(clean).digest("hex")}`;
  const digits = clean.replace(/[^0-9]/g, "");
  // Login matches phone numbers by suffix, so country-code variants must share
  // a bucket. Using the final 10 digits folds +977/0-prefixed spellings together.
  return digits ? `phone:${digits.slice(-10)}` : `invalid:${createHash("sha256").update(clean).digest("hex")}`;
}

/** bcrypt only uses the first 72 bytes, so reject longer UTF-8 passwords at registration. */
export function exceedsBcryptByteLimit(password: string): boolean {
  return Buffer.byteLength(password, "utf8") > 72;
}

export function matchesLegacyPassword(password: string, hash: string): boolean {
  if (!/^[a-f\d]{64}$/i.test(hash)) return false;

  const passwordHash = createHash("sha256").update(password).digest();
  return timingSafeEqual(passwordHash, Buffer.from(hash, "hex"));
}

/** Checks Have I Been Pwned's k-anonymity range API without disclosing a full password hash. */
export async function isCompromisedPassword(password: string): Promise<boolean> {
  const digest = createHash("sha1").update(password, "utf8").digest("hex").toUpperCase();
  const prefix = digest.slice(0, 5);
  const suffix = digest.slice(5);
  const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
    headers: { "Add-Padding": "true", "User-Agent": "HairCut-Password-Policy" },
    cache: "no-store",
    signal: AbortSignal.timeout(3000),
  });
  if (!response.ok) throw new Error("Compromised password check unavailable");
  const hashes = await response.text();
  return hashes.split(/\r?\n/).some((line) => line.split(":", 1)[0]?.toUpperCase() === suffix);
}

export function removeLegacyDemoAccounts(db: SalonDatabase): boolean {
  const legacyDemoIds = new Set(["user-owner", "user-admin", "user-client-1", "user-client-2"]);
  const legacyIds = new Set(db.users.filter((user) => legacyDemoIds.has(user.id)).map((user) => user.id));
  if (legacyIds.size === 0) return false;

  db.users = db.users.filter((user) => !legacyIds.has(user.id));
  db.appointments = db.appointments.filter((appointment) => !legacyIds.has(appointment.userId));
  db.notifications = db.notifications.filter((notification) => !legacyIds.has(notification.userId));
  db.loyaltyTransactions = db.loyaltyTransactions.filter((transaction) => !legacyIds.has(transaction.userId));
  return true;
}

export function matchesPhone(rawPhoneA?: string | null, rawPhoneB?: string | null): boolean {
  if (!rawPhoneA || !rawPhoneB) return false;
  const digitsA = rawPhoneA.replace(/[^0-9]/g, "");
  const digitsB = rawPhoneB.replace(/[^0-9]/g, "");

  if (digitsA.length < 7 || digitsB.length < 7) {
    return false;
  }

  return (
    digitsA === digitsB ||
    (digitsA.length >= 8 && digitsB.endsWith(digitsA)) ||
    (digitsB.length >= 8 && digitsA.endsWith(digitsB))
  );
}

export function findUserByIdentifier<T extends { email?: string | null; phone?: string | null }>(
  users: T[],
  identifier: string | null | undefined
): T | undefined {
  if (!identifier) return undefined;
  const cleanId = identifier.trim().toLowerCase();
  if (!cleanId) return undefined;

  const looksLikeEmail = cleanId.includes("@");
  const hasLetters = /[a-z]/i.test(cleanId);
  if (looksLikeEmail) {
    return users.find((user) => Boolean(user.email && user.email.toLowerCase() === cleanId));
  }
  if (hasLetters) return undefined;

  return users.find((user) => matchesPhone(cleanId, user.phone));
}

