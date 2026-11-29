import { withDatabaseRoute, readDatabase, writeDatabase } from "@/lib/db";
import { NextResponse } from "next/server";
import { getSafeUser, validateOrigin } from "@/lib/auth";
import { getRequestIdentity } from "@/lib/request-auth";
import { matchesPhone } from "@/lib/security";

const channels = ["app", "sms", "whatsapp", "email"] as const;
const genders = ["male", "female", "non-binary", "prefer-not-to-say"] as const;

async function patchHandler(request: Request) {
  if (!validateOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const identity = await getRequestIdentity(request);
  if (!identity) return NextResponse.json({ error: "Please sign in to update your profile." }, { status: 401 });

  try {
    if (Number(request.headers.get("content-length") || 0) > 450_000) {
      return NextResponse.json({ error: "Profile details are too large." }, { status: 413 });
    }
    let body: Record<string, unknown>;
    try {
      const parsed: unknown = await request.json();
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
      }
      body = parsed as Record<string, unknown>;
    } catch {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }
    const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const birthday = typeof body.birthday === "string" ? body.birthday.trim() : "";
    const gender = body.gender;
    const preferredChannel = body.preferredChannel;
    const profilePhotoUrl = body.profilePhotoUrl;

    if (!fullName || fullName.length > 100) {
      return NextResponse.json({ error: "Enter your name (up to 100 characters)." }, { status: 400 });
    }
    if (phone.length > 32 || phone.replace(/[^0-9]/g, "").length < 7) {
      return NextResponse.json({ error: "Enter a valid phone number with at least 7 digits." }, { status: 400 });
    }
    if (birthday && (!/^\d{4}-\d{2}-\d{2}$/.test(birthday) || Number.isNaN(Date.parse(`${birthday}T00:00:00`)) || birthday > new Date().toISOString().slice(0, 10))) {
      return NextResponse.json({ error: "Enter a valid birthday that is not in the future." }, { status: 400 });
    }
    if (gender !== undefined && (typeof gender !== "string" || !genders.includes(gender as typeof genders[number]))) {
      return NextResponse.json({ error: "Choose a valid profile option." }, { status: 400 });
    }
    if (preferredChannel !== undefined && (typeof preferredChannel !== "string" || !channels.includes(preferredChannel as typeof channels[number]))) {
      return NextResponse.json({ error: "Choose a valid way to receive updates." }, { status: 400 });
    }
    if (profilePhotoUrl !== undefined && profilePhotoUrl !== null) {
      if (typeof profilePhotoUrl !== "string" || profilePhotoUrl.length > 410_000) {
        return NextResponse.json({ error: "Choose a smaller profile photo (300 KB maximum after resizing)." }, { status: 400 });
      }
      const match = /^data:image\/jpeg;base64,([A-Za-z0-9+/]+={0,2})$/.exec(profilePhotoUrl);
      if (!match) return NextResponse.json({ error: "Upload a JPEG profile photo." }, { status: 400 });
      const imageBytes = Buffer.from(match[1], "base64");
      if (imageBytes.length > 300 * 1024 || imageBytes.length < 4 || imageBytes[0] !== 0xff || imageBytes[1] !== 0xd8 || imageBytes[2] !== 0xff) {
        return NextResponse.json({ error: "That photo could not be verified. Please choose another image." }, { status: 400 });
      }
    }

    const db = readDatabase();
    const user = db.users.find((item) => item.id === identity.user.id);
    if (!user) return NextResponse.json({ error: "Your account could not be found." }, { status: 404 });
    if (db.users.some((item) => item.id !== user.id && matchesPhone(phone, item.phone))) {
      return NextResponse.json({ error: "That phone number is already linked to another account." }, { status: 409 });
    }

    user.fullName = fullName;
    user.phone = phone;
    user.birthday = birthday || undefined;
    if (gender !== undefined) user.gender = gender as typeof genders[number];
    if (preferredChannel !== undefined) user.preferredChannel = preferredChannel as typeof channels[number];
    if (profilePhotoUrl !== undefined) user.profilePhotoUrl = typeof profilePhotoUrl === "string" ? profilePhotoUrl : undefined;
    writeDatabase(db);

    return NextResponse.json({ success: true, user: getSafeUser(user) });
  } catch {
    return NextResponse.json({ error: "We couldn’t save your profile. Please try again." }, { status: 500 });
  }
}

export const PATCH = withDatabaseRoute(patchHandler);
