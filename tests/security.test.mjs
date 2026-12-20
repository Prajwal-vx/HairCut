import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  isValidRequestOrigin,
  matchesLegacyPassword,
  removeLegacyDemoAccounts,
  matchesPhone,
  findUserByIdentifier,
  normalizeLoginIdentifier,
  safeEqual,
  exceedsBcryptByteLimit,
} from "../src/lib/security.ts";
import { createId, createReferralCode } from "../src/lib/ids.ts";
import { serializeJsonLd } from "../src/lib/json-ld.ts";
import { getClientIp } from "../src/lib/request.ts";

test("legacy SHA-256 password hashes can be verified and reject incorrect passwords", () => {
  const password = "LegacyPassword123";
  const hash = createHash("sha256").update(password).digest("hex");

  assert.equal(matchesLegacyPassword(password, hash), true);
  assert.equal(matchesLegacyPassword("IncorrectPassword123", hash), false);
  assert.equal(matchesLegacyPassword(password, "not-a-hash"), false);
});

test("mutations require a matching origin in every environment", () => {
  assert.equal(isValidRequestOrigin("https://salon.example", "salon.example", "production"), true);
  assert.equal(isValidRequestOrigin(null, "salon.example", "production"), false);
  assert.equal(isValidRequestOrigin("https://attacker.example", "salon.example", "production"), false);
  assert.equal(isValidRequestOrigin("http://salon.example", "salon.example", "production"), false);
  assert.equal(isValidRequestOrigin("http://localhost:3000", "localhost:3000", "development"), true);
  assert.equal(isValidRequestOrigin(null, "localhost:3000", "development"), false);
});

test("legacy demo users and only their related records are removed", () => {
  const db = {
    users: [{ id: "user-admin" }, { id: "real-user" }],
    appointments: [{ userId: "user-admin" }, { userId: "real-user" }],
    notifications: [{ userId: "user-admin" }, { userId: "real-user" }],
    loyaltyTransactions: [{ userId: "user-admin" }, { userId: "real-user" }],
  };
  assert.equal(removeLegacyDemoAccounts(db), true);
  assert.deepEqual(db.users.map((user) => user.id), ["real-user"]);
  assert.deepEqual(db.appointments.map((record) => record.userId), ["real-user"]);
  assert.deepEqual(db.notifications.map((record) => record.userId), ["real-user"]);
  assert.deepEqual(db.loyaltyTransactions.map((record) => record.userId), ["real-user"]);
  assert.equal(removeLegacyDemoAccounts(db), false);
});

test("identifier lookup does not collide empty phone strings", () => {
  // Mock users database where a Google OAuth user has an empty phone string
  const users = [
    { id: "oauth-user-1", email: "admin@google.com", phone: "" },
    { id: "regular-user-2", email: "client@example.com", phone: "+977 9800000000" },
  ];

  // An attacker entering an email that does not exist MUST NOT match oauth-user-1 whose phone is empty
  const nonExistentEmail = "attacker@random.com";
  assert.equal(findUserByIdentifier(users, nonExistentEmail), undefined);

  // Valid email should match exactly
  assert.equal(findUserByIdentifier(users, "admin@google.com")?.id, "oauth-user-1");

  // Valid phone format should match user 2
  assert.equal(findUserByIdentifier(users, "9800000000")?.id, "regular-user-2");
  assert.equal(findUserByIdentifier(users, "+977-9800000000")?.id, "regular-user-2");

  // Short digits (< 7) or empty digits must NOT match anyone
  assert.equal(findUserByIdentifier(users, "12345"), undefined);
  assert.equal(findUserByIdentifier(users, ""), undefined);
  assert.equal(findUserByIdentifier(users, null), undefined);
});

test("matchesPhone safely validates and normalizes phone numbers", () => {
  assert.equal(matchesPhone("", ""), false);
  assert.equal(matchesPhone("123", "123"), false);
  assert.equal(matchesPhone(null, "9800000000"), false);
  assert.equal(matchesPhone("9800000000", null), false);
  assert.equal(matchesPhone("+977 9800000000", "9800000000"), true);
  assert.equal(matchesPhone("9800000000", "+977-9800000000"), true);
  assert.equal(matchesPhone("+977 9800000000", "+977 9811111111"), false);
});

test("login identifiers normalize phone spellings into one rate-limit bucket", () => {
  assert.equal(normalizeLoginIdentifier("+977 9800000000"), "phone:9800000000");
  assert.equal(normalizeLoginIdentifier("980-000-0000"), "phone:9800000000");
  assert.equal(normalizeLoginIdentifier("  Client@Example.com "), "email:client@example.com");
  assert.equal(normalizeLoginIdentifier("   "), "");
  assert.match(normalizeLoginIdentifier("9779800000000@x"), /^invalid:/);
});

test("secret comparison is constant-time and rejects missing values", () => {
  assert.equal(safeEqual("correct-secret", "correct-secret"), true);
  assert.equal(safeEqual("correct-secret", "wrong-secret"), false);
  assert.equal(safeEqual(null, "correct-secret"), false);
  assert.equal(safeEqual("a", undefined), false);
});

test("registration rejects passwords that bcrypt would silently truncate", () => {
  assert.equal(exceedsBcryptByteLimit("a".repeat(72)), false);
  assert.equal(exceedsBcryptByteLimit("a".repeat(73)), true);
  assert.equal(exceedsBcryptByteLimit("😀".repeat(19)), true);
});

test("generated record IDs and referral codes are unique", () => {
  const ids = new Set(Array.from({ length: 500 }, () => createId("apt")));
  assert.equal(ids.size, 500);
  for (const id of ids) assert.match(id, /^apt-[0-9a-f]{24}$/);

  const codes = new Set(Array.from({ length: 500 }, () => createReferralCode("Aarav Sharma")));
  assert.equal(codes.size, 500);
  for (const code of codes) assert.match(code, /^[A-Z0-9]{12}$/);
});

test("JSON-LD serialization cannot break out of a script element", () => {
  const serialized = serializeJsonLd({ path: "</script><script>alert(1)</script>\u2028&" });
  assert.equal(serialized.includes("<"), false);
  assert.equal(serialized.includes(">"), false);
  assert.equal(serialized.includes("&"), false);
  assert.equal(serialized.includes("\u2028"), false);
  assert.equal(JSON.parse(serialized).path, "</script><script>alert(1)</script>\u2028&");
});

test("client IP comes from the first forwarded hop and rejects junk headers", () => {
  const forwarded = new Request("https://salon.example/api", {
    headers: { "x-forwarded-for": "203.0.113.7, 10.0.0.1", "x-real-ip": "198.51.100.2" },
  });
  assert.equal(getClientIp(forwarded), "203.0.113.7");

  const spoofed = new Request("https://salon.example/api", {
    headers: { "x-forwarded-for": "attacker, 203.0.113.7", "x-real-ip": "198.51.100.2" },
  });
  assert.equal(getClientIp(spoofed), "198.51.100.2");

  const missing = new Request("https://salon.example/api");
  assert.equal(getClientIp(missing), "unknown");
});

