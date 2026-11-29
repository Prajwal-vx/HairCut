import { AsyncLocalStorage } from "node:async_hooks";
import type { PoolClient } from "pg";
import type { SalonDatabase } from "../types";

export type DatabaseContext = { client: PoolClient; data: SalonDatabase; dirty: boolean };

const databaseContext = new AsyncLocalStorage<DatabaseContext>();

export function getDatabaseContext(): DatabaseContext | undefined {
  return databaseContext.getStore();
}

export function runWithDatabaseContext<T>(context: DatabaseContext, callback: () => T): T {
  return databaseContext.run(context, callback);
}
