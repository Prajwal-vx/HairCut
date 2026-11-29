import test from "node:test";
import assert from "node:assert/strict";
import { databaseSslConfig } from "../src/lib/database/config.ts";
import { DEFAULT_GALLERY } from "../src/lib/database/seed.ts";

test("hosted Postgres connections validate TLS certificates by default", () => {
  assert.deepEqual(databaseSslConfig(undefined), { rejectUnauthorized: true });
  assert.deepEqual(databaseSslConfig("require"), { rejectUnauthorized: true });
});

test("TLS can be disabled only with the explicit local-development setting", () => {
  assert.equal(databaseSslConfig("disable"), false);
  assert.equal(databaseSslConfig(" DISABLE "), false);
});

test("fresh databases do not publish fictional client gallery entries", () => {
  assert.deepEqual(DEFAULT_GALLERY, []);
});
