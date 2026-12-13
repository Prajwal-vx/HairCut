import test from "node:test";
import assert from "node:assert/strict";
import { databaseSslConfig } from "../src/lib/database/config.ts";
import { parseDatabaseSnapshot } from "../src/lib/database/snapshot.ts";
import { DEFAULT_GALLERY } from "../src/lib/database/seed.ts";

test("hosted Postgres connections validate TLS certificates by default", () => {
  assert.deepEqual(databaseSslConfig(undefined), { rejectUnauthorized: true });
  assert.deepEqual(databaseSslConfig("require"), { rejectUnauthorized: true });
});

test("TLS can be disabled only with the explicit local-development setting", () => {
  assert.throws(() => databaseSslConfig("disable", "production"), /only allowed in development/);
  assert.throws(() => databaseSslConfig("disable", "test"), /only allowed in development/);
  assert.equal(databaseSslConfig("disable", "development"), false);
  assert.equal(databaseSslConfig(" DISABLE ", "development"), false);
  assert.deepEqual(databaseSslConfig("disable", "development"), false);
});

test("fresh databases do not publish fictional client gallery entries", () => {
  assert.deepEqual(DEFAULT_GALLERY, []);
});

test("unreadable or incomplete local data is rejected instead of reset", () => {
  assert.throws(() => parseDatabaseSnapshot("{"), /original file was left untouched/);
  assert.throws(() => parseDatabaseSnapshot(JSON.stringify({ users: [], appointments: [] })), /invalid structure/);
  assert.deepEqual(
    parseDatabaseSnapshot(JSON.stringify({ users: [], stylists: [], services: [], appointments: [], galleryPhotos: [], notifications: [], loyaltyTransactions: [] })).users,
    [],
  );
});
