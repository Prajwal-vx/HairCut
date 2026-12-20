import { NextResponse } from "next/server";
import { withReadDatabaseRoute, readDatabase } from "@/lib/db";
import { VALID_TIME_SLOTS } from "@/constants/salon";
import { isBookableSalonDate } from "@/lib/salon-dates";

const holdsTimeSlot = (status: string) => status === "pending" || status === "upcoming";

async function getHandler(req: Request) {
  const { searchParams } = new URL(req.url);
  const visitDate = searchParams.get("date") || "";
  const stylistId = searchParams.get("stylistId") || "";

  if (!isBookableSalonDate(visitDate) || !stylistId) {
    return NextResponse.json({ error: "A valid date and stylist are required." }, { status: 400 });
  }

  const db = readDatabase();
  const activeStylists = db.stylists.filter((stylist) => stylist.active);
  const candidates = stylistId === "any"
    ? activeStylists
    : activeStylists.filter((stylist) => stylist.id === stylistId);

  if (candidates.length === 0) {
    return NextResponse.json({ error: "Stylist not found or unavailable." }, { status: 404 });
  }

  // One pass over appointments avoids rescanning the full list once for every
  // stylist and slot as the booking history grows.
  const candidateIds = new Set(candidates.map((stylist) => stylist.id));
  const occupied = new Set<string>();
  for (const appointment of db.appointments) {
    if (appointment.visitDate === visitDate && candidateIds.has(appointment.stylistId) && holdsTimeSlot(appointment.status)) {
      occupied.add(`${appointment.stylistId}:${appointment.timeSlot}`);
    }
  }
  const busySlots = [...VALID_TIME_SLOTS].filter((slot) =>
    candidates.every((stylist) => occupied.has(`${stylist.id}:${slot}`))
  );

  // Availability only exposes booked time slots, never customer or appointment details.
  return NextResponse.json({ busySlots }, { headers: { "Cache-Control": "private, no-store" } });
}

export const GET = withReadDatabaseRoute(getHandler);
