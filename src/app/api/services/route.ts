import { withReadDatabaseRoute, readDatabase } from "@/lib/db";
import { NextResponse } from "next/server";

async function getHandler() {
  const db = readDatabase();
  return NextResponse.json(
    { services: db.services },
    { headers: { "Cache-Control": "public, max-age=15, stale-while-revalidate=60" } },
  );
}
export const GET = withReadDatabaseRoute(getHandler);
