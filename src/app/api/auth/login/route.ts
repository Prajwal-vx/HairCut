import { withDatabaseRoute, readDatabase, writeDatabase } from "@/lib/db";
import { NextResponse } from "next/server";
import { comparePassword, getSafeUser, hashPassword, signToken, checkRateLimit, getRateLimitResetTime, validateOrigin } from "@/lib/auth";
import { findUserByIdentifier, normalizeLoginIdentifier } from "@/lib/security";
import { getClientIp } from "@/lib/request";
import { env } from "@/config/env";

async function postHandler(req: Request) {
  try {
    const contentLength = Number(req.headers.get("content-length") || 0);
    if (contentLength > 8192) return NextResponse.json({ error: "Request is too large." }, { status: 413 });
    // Origin validation for CSRF protection
    if (!validateOrigin(req)) {
      return NextResponse.json(
        { error: "Invalid origin." },
        { status: 403 }
      );
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }
    const { identifier, password } = body as Record<string, unknown>;

    if (typeof identifier !== "string" || typeof password !== "string" || !identifier.trim() || !password || identifier.length > 254 || password.length > 72) {
      return NextResponse.json(
        { error: "Phone number/email and password are required." },
        { status: 400 }
      );
    }

    // Rate limiting based on the real client hop and a canonical identifier so
    // alternate spellings of the same phone number cannot sidestep the limit.
    const ip = getClientIp(req);
    const canonicalIdentifier = normalizeLoginIdentifier(identifier);
    const rateLimitKey = `${ip}:${canonicalIdentifier}`;
    const accountRateLimitKey = `login-account:${canonicalIdentifier}`;

    const withinIpLimit = checkRateLimit(rateLimitKey, 5, 15 * 60 * 1000);
    const withinAccountLimit = checkRateLimit(accountRateLimitKey, 5, 15 * 60 * 1000);
    if (!withinIpLimit || !withinAccountLimit) {
      const resetTime = getRateLimitResetTime(rateLimitKey) || getRateLimitResetTime(accountRateLimitKey);
      const retryAfter = resetTime ? Math.ceil((resetTime - Date.now()) / 1000) : 60;
      return NextResponse.json(
        { error: "Too many login attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": retryAfter.toString() } }
      );
    }

    const db = readDatabase();
    const user = findUserByIdentifier(db.users, identifier);

    if (!user) {
      return NextResponse.json(
        { error: "Invalid credentials." },
        { status: 401 }
      );
    }

    const isValid = comparePassword(password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid credentials." },
        { status: 401 }
      );
    }

    if (!user.passwordHash.startsWith("$2")) {
      user.passwordHash = hashPassword(password);
      writeDatabase(db);
    }

    const token = signToken({
      userId: user.id,
      email: user.email,
      phone: user.phone,
      role: user.role,
      fullName: user.fullName,
    });

    const response = NextResponse.json({
      success: true,
      user: getSafeUser(user),
    });

    response.cookies.set("salon_token", token, {
      httpOnly: true,
      secure: env.isProduction,
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days to match token expiration
      sameSite: "lax",
    });

    return response;
  } catch {
    return NextResponse.json({ error: "Login is temporarily unavailable." }, { status: 500 });
  }
}

export const POST = withDatabaseRoute(postHandler);
