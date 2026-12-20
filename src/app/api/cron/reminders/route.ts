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

  try {
    const result = runAutomaticRemindersJob();
    return NextResponse.json({ success: true, result });
  } catch {
    return NextResponse.json({ error: "Reminder job failed." }, { status: 500 });
  }
}

// The reminder job reads and mutates the salon database, so it runs only from
// this authenticated POST entry point inside the transactional database context.
// A GET would be a mutating endpoint that normal browser GETs cannot authorize.
export const POST = withDatabaseRoute(postHandler);
