import { withDatabaseRoute, withReadDatabaseRoute, readDatabase, writeDatabase } from "@/lib/db";
import { NextResponse } from "next/server";
import { validateOrigin } from "@/lib/auth";
import { canManageSalon, getRequestIdentity } from "@/lib/request-auth";
import { Appointment, LoyaltyTransaction } from "@/lib/types";
import { createId } from "@/lib/ids";
import { VALID_APPOINTMENT_STATUSES, VALID_TIME_SLOTS } from "@/constants/salon";
import { getSalonDateString } from "@/lib/salon-dates";

const holdsTimeSlot = (status: string) => status === "pending" || status === "upcoming";

async function getHandler(req: Request) {
  const identity = await getRequestIdentity(req);
  if (!identity) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = readDatabase();
  let appointments = db.appointments;
  if (!canManageSalon(identity)) {
    appointments = appointments.filter((a) => a.userId === identity.user.id);
  }

  // Build lookup maps once instead of scanning each collection per appointment.
  const stylistById = new Map(db.stylists.map((s) => [s.id, s]));
  const serviceById = new Map(db.services.map((s) => [s.id, s]));
  const userById = new Map(db.users.map((u) => [u.id, u]));
  const enriched = appointments.map((a) => {
    const stylist = stylistById.get(a.stylistId);
    const service = serviceById.get(a.serviceId);
    const user = userById.get(a.userId);
    return { ...a, stylistName: stylist?.name, serviceName: service?.name, userName: user?.fullName };
  });

  return NextResponse.json({ appointments: enriched }, { headers: { "Cache-Control": "private, no-store" } });
}

async function postHandler(req: Request) {
  // Origin validation for CSRF protection
  if (!validateOrigin(req)) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }

  const identity = await getRequestIdentity(req);
  if (!identity) return NextResponse.json({ error: "Please log in to book an appointment." }, { status: 401 });
  const userId = identity.user.id;

  if (Number(req.headers.get("content-length") || 0) > 8192) {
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

  const { stylistId, serviceId, visitDate, timeSlot, notes } = body as Record<string, unknown>;
  if (typeof stylistId !== "string" || typeof serviceId !== "string" || typeof visitDate !== "string" || typeof timeSlot !== "string" || !stylistId || !serviceId || !visitDate || !timeSlot) {
    return NextResponse.json({ error: "Stylist, service, date, and time are required." }, { status: 400 });
  }

  const parsedVisitDate = /^\d{4}-\d{2}-\d{2}$/.test(visitDate)
    ? new Date(`${visitDate}T00:00:00.000Z`)
    : null;
  const today = getSalonDateString();
  const maxDate = getSalonDateString(180);
  if (!parsedVisitDate || parsedVisitDate.toISOString().slice(0, 10) !== visitDate || visitDate <= today || visitDate > maxDate) {
    return NextResponse.json({ error: "Appointments must be booked for a future date within the next 180 days." }, { status: 400 });
  }
  if (typeof timeSlot !== "string" || !VALID_TIME_SLOTS.has(timeSlot)) {
    return NextResponse.json({ error: "Please choose a valid salon time slot." }, { status: 400 });
  }
  if (typeof notes !== "undefined" && (typeof notes !== "string" || notes.length > 500)) {
    return NextResponse.json({ error: "Notes must be 500 characters or fewer." }, { status: 400 });
  }

  const db = readDatabase();
  const service = db.services.find((s) => s.id === serviceId);
  if (!service) return NextResponse.json({ error: "Service not found." }, { status: 404 });

  let assignedStylistId = stylistId;
  if (assignedStylistId === "any") {
    const availableStylist = db.stylists.find(
      (stylist) => stylist.active && !db.appointments.some(
        (appointment) => appointment.stylistId === stylist.id && appointment.visitDate === visitDate && appointment.timeSlot === timeSlot && holdsTimeSlot(appointment.status)
      )
    );
    if (!availableStylist) {
      return NextResponse.json({ error: "No stylist is available for that time. Please choose another slot.", code: "SLOT_CONFLICT" }, { status: 409 });
    }
    assignedStylistId = availableStylist.id;
  }

  const stylist = db.stylists.find((item) => item.id === assignedStylistId && item.active);
  if (!stylist) return NextResponse.json({ error: "Stylist not found or unavailable." }, { status: 404 });

  // Check slot availability (same stylist, same date, same time)
  const conflict = db.appointments.find(
    (a) => a.stylistId === assignedStylistId && a.visitDate === visitDate && a.timeSlot === timeSlot && holdsTimeSlot(a.status)
  );
  if (conflict) {
    return NextResponse.json({ error: "This time slot is already booked. Please choose another.", code: "SLOT_CONFLICT" }, { status: 409 });
  }

  const newApt: Appointment = {
    id: createId("apt"),
    userId,
    stylistId: assignedStylistId,
    serviceId,
    visitDate,
    timeSlot,
    status: "pending",
    notes: notes?.trim() || "",
    amountPaid: service.price,
    createdAt: new Date().toISOString(),
    statusHistory: [{ status: "pending", changedAt: new Date().toISOString(), changedBy: "customer" }],
  };

  db.appointments.push(newApt);

  // Tell the customer their request was received, and alert staff in their in-app inbox.
  db.notifications.unshift({
    id: createId("notif"),
    userId,
    type: "booking_request_received",
    channel: "app",
    status: "pending",
    message: `We received your request for ${service.name} on ${visitDate} at ${timeSlot}. It is awaiting salon confirmation.`,
    sentAt: new Date().toISOString(),
  });
  const staffUsers = db.users.filter((item) => item.role === "ADMIN" || item.role === "OWNER" || item.isAdmin);
  staffUsers.forEach((staff) => db.notifications.unshift({
    id: createId("notif"),
    userId: staff.id,
    type: "booking_request",
    channel: "app",
    status: "pending",
    message: `New appointment request from ${identity.user.fullName}: ${service.name} on ${visitDate} at ${timeSlot}. Please review it in the admin portal.`,
    sentAt: new Date().toISOString(),
  }));

  writeDatabase(db);

  return NextResponse.json({
    success: true,
    appointment: { ...newApt, serviceName: service.name, stylistName: stylist?.name },
  });
}

async function patchHandler(req: Request) {
  // Origin validation for CSRF protection
  if (!validateOrigin(req)) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }

  const identity = await getRequestIdentity(req);
  if (!identity) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const { appointmentId, status } = body as Record<string, unknown>;
  if (typeof appointmentId !== "string" || !appointmentId || typeof status !== "string" || !VALID_APPOINTMENT_STATUSES.has(status)) {
    return NextResponse.json({ error: "appointmentId and status required" }, { status: 400 });
  }

  const db = readDatabase();
  const aptIndex = db.appointments.findIndex((a) => a.id === appointmentId);
  if (aptIndex === -1) return NextResponse.json({ error: "Appointment not found." }, { status: 404 });
  if (Number(req.headers.get("content-length") || 0) > 4096) {
    return NextResponse.json({ error: "Request is too large." }, { status: 413 });
  }

  const apt = db.appointments[aptIndex];
  const isStaffOrOwner = canManageSalon(identity);

  // Clients may withdraw their own pending request or cancel their own confirmed visit.
  if (!isStaffOrOwner) {
    if (apt.userId !== identity.user.id || status !== "cancelled" || !holdsTimeSlot(apt.status)) {
      return NextResponse.json({ error: "You can only cancel your own pending request or confirmed appointment." }, { status: 403 });
    }
  } else if (apt.status === "pending") {
    if (status !== "upcoming" && status !== "declined") {
      return NextResponse.json({ error: "Pending requests can only be confirmed or declined." }, { status: 409 });
    }
  } else if (apt.status === "upcoming") {
    if (status !== "completed" && status !== "cancelled" && status !== "no-show") {
      return NextResponse.json({ error: "Confirmed appointments can only be completed, cancelled, or marked no-show." }, { status: 409 });
    }
  } else {
    return NextResponse.json({ error: "This appointment can no longer be updated." }, { status: 409 });
  }

  db.appointments[aptIndex].status = status as Appointment["status"];
  db.appointments[aptIndex].statusHistory ??= [];
  db.appointments[aptIndex].statusHistory.push({
    status: status as Appointment["status"],
    changedAt: new Date().toISOString(),
    changedBy: isStaffOrOwner ? "staff" : "customer",
  });

  if (status === "upcoming" || status === "declined" || (status === "cancelled" && isStaffOrOwner)) {
    const service = db.services.find((item) => item.id === apt.serviceId);
    const message = status === "upcoming"
      ? `Your appointment request for ${service?.name || "your service"} on ${apt.visitDate} at ${apt.timeSlot} is confirmed. We look forward to seeing you!`
      : status === "declined"
        ? `Your appointment request for ${service?.name || "your service"} on ${apt.visitDate} at ${apt.timeSlot} could not be accepted. Please choose another time or contact the salon.`
        : `Your confirmed appointment for ${service?.name || "your service"} on ${apt.visitDate} at ${apt.timeSlot} was cancelled by the salon. Please contact us if you need help.`;
    db.notifications.unshift({
      id: createId("notif"),
      userId: apt.userId,
      type: status === "upcoming" ? "booking_confirmed" : "booking_declined",
      channel: "app",
      status: "pending",
      message,
      sentAt: new Date().toISOString(),
    });
  }

  if (status === "cancelled" && !isStaffOrOwner) {
    const staffUsers = db.users.filter((item) => item.role === "ADMIN" || item.role === "OWNER" || item.isAdmin);
    staffUsers.forEach((staff) => db.notifications.unshift({
      id: createId("notif"),
      userId: staff.id,
      type: "booking_request_cancelled",
      channel: "app",
      status: "pending",
      message: `${identity.user.fullName} cancelled their appointment for ${apt.visitDate} at ${apt.timeSlot}.`,
      sentAt: new Date().toISOString(),
    }));
  }

  if (status === "completed") {
    db.appointments[aptIndex].completedAt = new Date().toISOString();

    // Update user lastVisitDate & style streak
    const userIdx = db.users.findIndex((u) => u.id === apt.userId);
    if (userIdx !== -1) {
      const user = db.users[userIdx];
      const lastVisit = user.lastVisitDate ? new Date(user.lastVisitDate) : null;
      const completedAt = new Date();
      let newStreak = (user.styleStreak || 0) + 1;

      // Streak bonus: only if revisit was within 35-42 day window
      if (lastVisit) {
        const daysSince = Math.floor((completedAt.getTime() - lastVisit.getTime()) / (1000 * 60 * 60 * 24));
        if (daysSince > 42) newStreak = 1; // streak resets if too late
      }

      const service = db.services.find((s) => s.id === apt.serviceId);
      const basePoints = Math.floor((service?.price || 0) / 10);
      const streakBonus = newStreak > 1 ? 20 : 0;
      const totalPoints = basePoints + streakBonus;

      db.users[userIdx].lastVisitDate = completedAt.toISOString();
      db.users[userIdx].styleStreak = newStreak;
      db.users[userIdx].loyaltyPoints = (user.loyaltyPoints || 0) + totalPoints;

      // Log loyalty transaction
      const lt: LoyaltyTransaction = {
        id: createId("lt"),
        userId: apt.userId,
        pointsEarned: totalPoints,
        pointsRedeemed: 0,
        reason: `${service?.name || "Service"} visit (रू ${apt.amountPaid})${streakBonus > 0 ? ` + Streak Bonus x${newStreak}` : ""}`,
        createdAt: completedAt.toISOString(),
      };
      db.loyaltyTransactions.push(lt);
    }
  }

  writeDatabase(db);

  return NextResponse.json({ success: true, appointment: db.appointments[aptIndex] });
}

export const GET = withReadDatabaseRoute(getHandler);

export const POST = withDatabaseRoute(postHandler);

export const PATCH = withDatabaseRoute(patchHandler);
