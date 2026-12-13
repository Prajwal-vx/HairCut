import { withDatabaseRoute, readDatabase, writeDatabase } from "@/lib/db";
import { NextResponse } from "next/server";
import { getSafeUser, hashPassword, signToken, checkRateLimit, getRateLimitResetTime, validateOrigin } from "@/lib/auth";
import { exceedsBcryptByteLimit, isCompromisedPassword, matchesPhone } from "@/lib/security";
import { getClientIp } from "@/lib/request";
import { createId, createReferralCode } from "@/lib/ids";
import { User, LoyaltyTransaction } from "@/lib/types";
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
    const { fullName, phone, email, password, gender, preferredChannel, referralCodeInput } = body as Record<string, unknown>;

    if (typeof fullName !== "string" || typeof phone !== "string" || typeof email !== "string" || typeof password !== "string" || !fullName.trim() || !phone.trim() || !email.trim() || !password) {
      return NextResponse.json(
        { error: "Full name, phone, email, and password are required." },
        { status: 400 }
      );
    }

    if (fullName.trim().length > 100 || phone.length > 32 || email.length > 254 || password.length > 72 || exceedsBcryptByteLimit(password) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return NextResponse.json({ error: "Please provide valid registration details." }, { status: 400 });
    }
    if (gender !== undefined && (typeof gender !== "string" || !["male", "female", "non-binary", "prefer-not-to-say"].includes(gender as NonNullable<User["gender"]>))) {
      return NextResponse.json({ error: "Please select a valid gender option." }, { status: 400 });
    }
    if (preferredChannel !== undefined && (typeof preferredChannel !== "string" || !["app", "sms", "whatsapp", "email"].includes(preferredChannel as NonNullable<User["preferredChannel"]>))) {
      return NextResponse.json({ error: "Please select a valid notification channel." }, { status: 400 });
    }
    if (referralCodeInput !== undefined && (typeof referralCodeInput !== "string" || referralCodeInput.length > 64)) {
      return NextResponse.json({ error: "Referral code is invalid." }, { status: 400 });
    }

    // Password strength validation
    if (password.length < 12) {
      return NextResponse.json(
        { error: "Password must be at least 12 characters long." },
        { status: 400 }
      );
    }

    // Check for at least one letter and one number
    if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
      return NextResponse.json(
        { error: "Password must contain at least one letter and one number." },
        { status: 400 }
      );
    }

    // Rate limiting based on the trusted first hop only.
    const ip = getClientIp(req);
    if (!checkRateLimit(`register:${ip}`, 5, 15 * 60 * 1000)) {
      const resetTime = getRateLimitResetTime(`register:${ip}`);
      const retryAfter = resetTime ? Math.ceil((resetTime - Date.now()) / 1000) : 900;
      return NextResponse.json(
        { error: "Too many registration attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": retryAfter.toString() } }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim().replace(/[^0-9]/g, "");

    if (cleanPhone.length < 7) {
      return NextResponse.json(
        { error: "Please provide a valid phone number (at least 7 digits)." },
        { status: 400 }
      );
    }

    const emailAllowed = checkRateLimit(`register-email:${cleanEmail}`, 5, 15 * 60 * 1000);
    const phoneAllowed = checkRateLimit(`register-phone:${cleanPhone}`, 5, 15 * 60 * 1000);
    if (!emailAllowed || !phoneAllowed) {
      const resetTime = getRateLimitResetTime(`register-email:${cleanEmail}`) || getRateLimitResetTime(`register-phone:${cleanPhone}`);
      const retryAfter = resetTime ? Math.ceil((resetTime - Date.now()) / 1000) : 900;
      return NextResponse.json(
        { error: "Too many registration attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": retryAfter.toString() } }
      );
    }

    // Apply limits before the outbound breach lookup to prevent it being used
    // as an unmetered request amplifier.
    try {
      if (await isCompromisedPassword(password)) {
        return NextResponse.json({ error: "This password has appeared in a data breach. Choose a different password." }, { status: 400 });
      }
    } catch {
      return NextResponse.json({ error: "Password safety check is temporarily unavailable. Please try again." }, { status: 503 });
    }

    const db = readDatabase();

    // Check duplicate email or phone (preventing empty string collisions and supporting country codes)
    const exists = db.users.some((u) => {
      const emailMatches = u.email.toLowerCase() === cleanEmail;
      const phoneMatches = matchesPhone(cleanPhone, u.phone);
      return emailMatches || phoneMatches;
    });

    if (exists) {
      return NextResponse.json(
        { error: "An account with this email or phone number already exists." },
        { status: 409 }
      );
    }

    const newUserId = createId("user");
    let myReferralCode = createReferralCode(fullName);
    while (db.users.some((u) => u.referralCode?.toUpperCase() === myReferralCode.toUpperCase())) {
      myReferralCode = createReferralCode(fullName);
    }

    // Initial welcome loyalty points bonus: 50 points
    let startingPoints = 50;
    const transactions: LoyaltyTransaction[] = [
      {
        id: createId("lt"),
        userId: newUserId,
        pointsEarned: 50,
        pointsRedeemed: 0,
        reason: "Welcome to Uptown Hair Birtamode Bonus",
        createdAt: new Date().toISOString(),
      },
    ];

    // Referral bonus if code provided
    if (referralCodeInput) {
      const referrer = db.users.find(
        (u) => u.referralCode?.toUpperCase() === referralCodeInput.trim().toUpperCase()
      );
      if (referrer) {
        startingPoints += 25;
        referrer.loyaltyPoints += 50;
        transactions.push(
          {
            id: createId("lt"),
            userId: newUserId,
            pointsEarned: 25,
            pointsRedeemed: 0,
            reason: `Referred by ${referrer.fullName}`,
            createdAt: new Date().toISOString(),
          },
          {
            id: createId("lt"),
            userId: referrer.id,
            pointsEarned: 50,
            pointsRedeemed: 0,
            reason: `Friend referral reward (${fullName})`,
            createdAt: new Date().toISOString(),
          }
        );
      }
    }

    const newUser: User = {
      id: newUserId,
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: cleanEmail,
      passwordHash: hashPassword(password),
      role: "CLIENT",
      gender: (gender as User["gender"]) || "prefer-not-to-say",
      profilePhotoUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300&auto=format&fit=crop&q=80",
      loyaltyPoints: startingPoints,
      styleStreak: 1, // Starts journey
      lastVisitDate: null,
      referralCode: myReferralCode,
      referredBy: referralCodeInput ? referralCodeInput.trim().toUpperCase() : null,
      preferredChannel: (preferredChannel as User["preferredChannel"]) || "whatsapp",
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    db.loyaltyTransactions.push(...transactions);
    writeDatabase(db);

    const token = signToken({
      userId: newUser.id,
      email: newUser.email,
      phone: newUser.phone,
      role: newUser.role,
      fullName: newUser.fullName,
    });

    const response = NextResponse.json({
      success: true,
      user: getSafeUser(newUser),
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
    return NextResponse.json({ error: "Registration is temporarily unavailable." }, { status: 500 });
  }
}

export const POST = withDatabaseRoute(postHandler);
