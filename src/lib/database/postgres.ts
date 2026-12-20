import { Pool } from "pg";
import type { SalonDatabase } from "../types";
import { runWithDatabaseContext, type DatabaseContext } from "./context";
import { createInitialDatabase } from "./seed";
import { databaseSslConfig } from "./config";

const globalPool = globalThis as typeof globalThis & { salonPool?: Pool };

function getPool(): Pool {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required for hosted database access.");
  const configuredMax = Number.parseInt(process.env.DATABASE_POOL_MAX || "5", 10);
  const max = Number.isFinite(configuredMax) ? Math.min(20, Math.max(1, configuredMax)) : 5;
  globalPool.salonPool ??= new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: databaseSslConfig(),
    // Allow a few concurrent reads per warm serverless instance while keeping
    // connection counts bounded. Hosts with strict DB limits can tune this.
    max,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 5_000,
  });
  return globalPool.salonPool;
}

/** Runs a route in a Postgres transaction and locks the state row during writes. */
export function withDatabaseRoute<T extends (...args: never[]) => Promise<Response>>(handler: T): T {
  return (async (...args: Parameters<T>) => {
    if (!process.env.DATABASE_URL) return handler(...args);
    const client = await getPool().connect();
    try {
      await client.query("BEGIN");
      await client.query(
        "INSERT INTO public.salon_state (id, data) VALUES (1, $1::jsonb) ON CONFLICT (id) DO NOTHING",
        [JSON.stringify(createInitialDatabase())],
      );
      const result = await client.query<{ data: SalonDatabase }>(
        "SELECT data FROM public.salon_state WHERE id = 1 FOR UPDATE",
      );
      const context: DatabaseContext = { client, data: result.rows[0].data, dirty: false };
      const response = await runWithDatabaseContext(context, () => handler(...args));
      if (context.dirty) {
        await client.query(
          "UPDATE public.salon_state SET data = $1::jsonb, updated_at = now() WHERE id = 1",
          [JSON.stringify(context.data)],
        );
      }
      await client.query("COMMIT");
      return response;
    } catch (error) {
      await client.query("ROLLBACK").catch(() => undefined);
      throw error;
    } finally {
      client.release();
    }
  }) as T;
}

/** Reads the shared state without taking the write lock used by mutations. */
export function withReadDatabaseRoute<T extends (...args: never[]) => Promise<Response>>(handler: T): T {
  return (async (...args: Parameters<T>) => {
    if (!process.env.DATABASE_URL) return handler(...args);
    const client = await getPool().connect();
    try {
      const result = await client.query<{ data: SalonDatabase }>(
        "SELECT data FROM public.salon_state WHERE id = 1",
      );
      const context: DatabaseContext = {
        client,
        data: result.rows[0]?.data ?? createInitialDatabase(),
        dirty: false,
      };
      return await runWithDatabaseContext(context, () => handler(...args));
    } finally {
      client.release();
    }
  }) as T;
}
