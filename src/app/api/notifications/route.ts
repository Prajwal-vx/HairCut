import { withDatabaseRoute, withReadDatabaseRoute, readDatabase, writeDatabase } from "@/lib/db";
import { NextResponse } from "next/server";
import { validateOrigin } from "@/lib/auth";
import { getRequestIdentity } from "@/lib/request-auth";

async function getHandler(req: Request) {
  const identity = await getRequestIdentity(req);
  if (!identity) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = readDatabase();
  const myNotifs = db.notifications.filter((n) => n.userId === identity.user.id);
  return NextResponse.json({ notifications: myNotifs });
}

async function patchHandler(req: Request) {
  // Origin validation for CSRF protection
  if (!validateOrigin(req)) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }

  const identity = await getRequestIdentity(req);
  if (!identity) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (Number(req.headers.get("content-length") || 0) > 4096) {
    return NextResponse.json({ error: "Request is too large." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const { notificationId } = body as Record<string, unknown>;
  if (typeof notificationId !== "string" || !notificationId) {
    return NextResponse.json({ error: "notificationId is required." }, { status: 400 });
  }

  const db = readDatabase();
  const idx = db.notifications.findIndex((n) => n.id === notificationId && n.userId === identity.user.id);
  if (idx === -1) {
    return NextResponse.json({ error: "Notification not found." }, { status: 404 });
  }
  db.notifications[idx].status = "read";
  writeDatabase(db);
  return NextResponse.json({ success: true });
}

export const GET = withReadDatabaseRoute(getHandler);

export const PATCH = withDatabaseRoute(patchHandler);
