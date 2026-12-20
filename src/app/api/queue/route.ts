import { withDatabaseRoute, withReadDatabaseRoute, readDatabase, writeDatabase } from "@/lib/db";
import { NextResponse } from "next/server";
import { validateOrigin } from "@/lib/auth";
import { canManageSalon, getRequestIdentity } from "@/lib/request-auth";
import { SalonDatabase, WalkInEntry, QueueStatus } from "@/lib/types";
import { createId } from "@/lib/ids";

const VALID_STATUSES: QueueStatus[] = ["waiting", "in-service", "completed", "skipped", "left"];

function canManageQueue(identity: Awaited<ReturnType<typeof getRequestIdentity>>): boolean {
  return Boolean(identity && (identity.user.role === "STYLIST" || canManageSalon(identity)));
}

function calculateEstimatedWait(position: number): number {
  // Average service time is 20 minutes per person
  return position * 20;
}

function updateQueuePositions(db: SalonDatabase): void {
  if (!db.walkInQueue) return;

  const waitingEntries = db.walkInQueue
    .filter((entry) => entry.status === "waiting")
    .sort((a, b) => new Date(a.joinedAt).getTime() - new Date(b.joinedAt).getTime());

  waitingEntries.forEach((entry, index) => {
    entry.position = index + 1;
    entry.estimatedWaitMinutes = calculateEstimatedWait(entry.position);
  });
}

async function getHandler(req: Request) {
  const identity = await getRequestIdentity(req);
  if (!identity) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = readDatabase();
  const walkInQueue = db.walkInQueue ?? [];

  const waitingEntries = walkInQueue
    .filter((entry) => entry.status === "waiting")
    .sort((a, b) => new Date(a.joinedAt).getTime() - new Date(b.joinedAt).getTime());
  const waitById = new Map(waitingEntries.map((entry, index) => [entry.id, { position: index + 1, estimatedWaitMinutes: calculateEstimatedWait(index + 1) }]));
  const queue = walkInQueue.map((entry) => {
    const wait = waitById.get(entry.id);
    return wait ? { ...entry, ...wait } : entry;
  });

  // Return full queue for staff, or user's entry for clients
  if (canManageQueue(identity)) {
    return NextResponse.json({ queue });
  }

  const userEntry = queue.find((entry) => entry.userId === identity.user.id);
  return NextResponse.json({ queue: userEntry ? [userEntry] : [] });
}

function optionalText(value: unknown, maxLength: number): string | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string" || value.length > maxLength) return undefined;
  return value.trim() || undefined;
}

async function postHandler(req: Request) {
  if (!validateOrigin(req)) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }

  const identity = await getRequestIdentity(req);
  if (!identity) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (Number(req.headers.get("content-length") || 0) > 16_384) {
    return NextResponse.json({ error: "Request is too large." }, { status: 413 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const name = optionalText(body.name, 100);
  const phone = optionalText(body.phone, 40);
  const serviceId = optionalText(body.serviceId, 64);
  const stylistId = optionalText(body.stylistId, 64);
  const notes = optionalText(body.notes, 500);

  const db = readDatabase();
  if (!db.walkInQueue) db.walkInQueue = [];

  // Check if user is already in queue
  const existing = db.walkInQueue.find((entry) => entry.userId === identity.user.id && entry.status === "waiting");
  if (existing) {
    return NextResponse.json({ error: "You are already in the queue." }, { status: 409 });
  }

  const now = new Date().toISOString();
  const queueEntry: WalkInEntry = {
    id: createId("queue"),
    name: name || identity.user.fullName,
    userId: identity.user.id,
    phone: phone || identity.user.phone,
    serviceId,
    stylistId,
    position: 0, // Will be calculated
    status: "waiting",
    estimatedWaitMinutes: 0, // Will be calculated
    joinedAt: now,
    notes,
  };

  db.walkInQueue.push(queueEntry);
  updateQueuePositions(db);
  writeDatabase(db);

  return NextResponse.json({ success: true, queueEntry }, { status: 201 });
}

async function patchHandler(req: Request) {
  if (!validateOrigin(req)) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }

  const identity = await getRequestIdentity(req);
  if (!identity) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Only staff can update queue entries
  if (!canManageQueue(identity)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const db = readDatabase();
  if (!db.walkInQueue) db.walkInQueue = [];

  if (typeof body.id !== "string" || !body.id) {
    return NextResponse.json({ error: "Queue entry ID is required." }, { status: 400 });
  }
  if (body.status !== undefined && !VALID_STATUSES.includes(body.status as QueueStatus)) {
    return NextResponse.json({ error: "Invalid queue status." }, { status: 400 });
  }
  if (body.stylistId !== undefined && (typeof body.stylistId !== "string" || body.stylistId.length > 64)) {
    return NextResponse.json({ error: "Invalid stylist." }, { status: 400 });
  }
  if (body.notes !== undefined && (typeof body.notes !== "string" || body.notes.length > 500)) {
    return NextResponse.json({ error: "Notes must be 500 characters or fewer." }, { status: 400 });
  }

  const idx = db.walkInQueue.findIndex((e: WalkInEntry) => e.id === body.id);
  if (idx === -1) {
    return NextResponse.json({ error: "Queue entry not found." }, { status: 404 });
  }

  const updated: WalkInEntry = {
    ...db.walkInQueue[idx],
    status: body.status !== undefined ? (body.status as QueueStatus) : db.walkInQueue[idx].status,
    stylistId: body.stylistId !== undefined ? (body.stylistId as string) : db.walkInQueue[idx].stylistId,
    notes: body.notes !== undefined ? (body.notes as string) : db.walkInQueue[idx].notes,
  };

  // Update timestamps based on status
  if (body.status === "in-service" && db.walkInQueue[idx].status !== "in-service") {
    updated.startedAt = new Date().toISOString();
  }
  if (body.status === "completed" && db.walkInQueue[idx].status !== "completed") {
    updated.completedAt = new Date().toISOString();
  }

  db.walkInQueue[idx] = updated;
  updateQueuePositions(db);
  writeDatabase(db);

  return NextResponse.json({ success: true, queueEntry: updated });
}

async function deleteHandler(req: Request) {
  if (!validateOrigin(req)) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }

  const identity = await getRequestIdentity(req);
  if (!identity) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(req.url);
  const entryId = url.searchParams.get("id");

  if (!entryId) {
    return NextResponse.json({ error: "Entry ID is required." }, { status: 400 });
  }

  const db = readDatabase();
  if (!db.walkInQueue) db.walkInQueue = [];

  const idx = db.walkInQueue.findIndex((e: WalkInEntry) => e.id === entryId);

  // Users can only delete their own entries, staff can delete any
  if (idx === -1) {
    return NextResponse.json({ error: "Queue entry not found." }, { status: 404 });
  }

  if (!canManageQueue(identity) && db.walkInQueue[idx].userId !== identity.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  db.walkInQueue.splice(idx, 1);
  updateQueuePositions(db);
  writeDatabase(db);

  return NextResponse.json({ success: true });
}

export const GET = withReadDatabaseRoute(getHandler);

export const POST = withDatabaseRoute(postHandler);

export const PATCH = withDatabaseRoute(patchHandler);

export const DELETE = withDatabaseRoute(deleteHandler);
