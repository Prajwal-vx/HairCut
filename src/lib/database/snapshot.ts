import type { SalonDatabase } from "../types";

/** Parse the local JSON store without allowing malformed data to trigger a reset. */
export function parseDatabaseSnapshot(raw: string): SalonDatabase {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    throw new Error("Local salon data is unreadable; the original file was left untouched.", { cause: error });
  }

  const collections = ["users", "stylists", "services", "appointments", "galleryPhotos", "notifications", "loyaltyTransactions"] as const;
  if (!parsed || typeof parsed !== "object" || collections.some((key) => !Array.isArray((parsed as Record<string, unknown>)[key]))) {
    throw new Error("Local salon data has an invalid structure; the original file was left untouched.");
  }
  return parsed as SalonDatabase;
}
