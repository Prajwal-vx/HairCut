import { withReadDatabaseRoute } from "@/lib/db";
import { NextResponse } from "next/server";
import { getSafeUser } from "@/lib/auth";
import { getRequestIdentity } from "@/lib/request-auth";

async function getHandler(req: Request) {
  try {
    const identity = await getRequestIdentity(req);
    if (!identity) {
      return NextResponse.json({ user: null });
    }

    return NextResponse.json({ user: getSafeUser(identity.user) });
  } catch {
    return NextResponse.json({ error: "Account information is temporarily unavailable." }, { status: 503 });
  }
}

export const GET = withReadDatabaseRoute(getHandler);
