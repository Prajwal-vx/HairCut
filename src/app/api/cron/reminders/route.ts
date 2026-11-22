import { NextResponse } from "next/server";
import { withDatabaseRoute } from "@/lib/db";
import { runAutomaticRemindersJob } from "@/lib/reminders";
import { validateOrigin } from "@/lib/auth";
import { canManageSalon, getRequestIdentity } from "@/lib/request-auth";
import { safeEqual } from "@/lib/security";
import { env } from "@/config/env";

function isAuthorizedCronRequest(req: Request): boolean {
  const configuredSecret = env.cronSecret?.trim();
  return Boolean(configuredSecret && safeEqual(req.headers.get("x-cron-secret"), configuredSecret));
}

async function postHandler(req: Request) {
  const isCronRequest = isAuthorizedCronRequest(req);
  if (!isCronRequest && !canManageSalon(await getRequestIdentity(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Cron jobs call the endpoint directly; browser requests still need origin checks.
  if (!isCronRequest && !validateOrigin(req)) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }

  const result = runAutomaticRemindersJob();
  return NextResponse.json({ success: true, result });
}

async function getHandler(req: Request) {
  if (!validateOrigin(req)) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }

  const identity = await getRequestIdentity(req);
  if (!canManageSalon(identity)) {
    return NextResponse.json({ error: "Staff or Owner access required." }, { status: 403 });
  }
  const result = runAutomaticRemindersJob();
  return NextResponse.json({ success: true, result });
}

// The reminder job reads and mutates the salon database, so both entry points
// must run inside the transactional database context.
export const POST = withDatabaseRoute(postHandler);
export const GET = withDatabaseRoute(getHandler);
