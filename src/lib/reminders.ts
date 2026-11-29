import { readDatabase, writeDatabase } from "./db";
import { NotificationLog } from "./types";
import { createId } from "./ids";

export interface ReminderCheckResult {
  totalUsersChecked: number;
  remindersSent: number;
  remindersSkippedAlreadyBooked: number;
  remindersSkippedAlreadySent: number;
  details: Array<{
    userId: string;
    userName: string;
    daysSinceLastVisit: number;
    action: "sent" | "skipped_already_booked" | "skipped_already_sent" | "not_due";
    reason?: string;
  }>;
}

export function runAutomaticRemindersJob(): ReminderCheckResult {
  const db = readDatabase();
  const now = new Date();

  let remindersSent = 0;
  let remindersSkippedAlreadyBooked = 0;
  let remindersSkippedAlreadySent = 0;
  const details: ReminderCheckResult["details"] = [];

  for (const user of db.users) {
    if (!user.lastVisitDate) {
      continue;
    }

    const lastVisit = new Date(user.lastVisitDate);
    const diffMs = now.getTime() - lastVisit.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    // Check if within 35-40 days window
    if (diffDays >= 35 && diffDays <= 40) {
      // 1. Check if client has already booked an upcoming appointment (Rule 6: cancel/skip reminder)
      const hasUpcomingBooking = db.appointments.some(
        (apt) => apt.userId === user.id && (apt.status === "upcoming" || apt.status === "pending")
      );

      if (hasUpcomingBooking) {
        remindersSkippedAlreadyBooked++;
        details.push({
          userId: user.id,
          userName: user.fullName,
          daysSinceLastVisit: diffDays,
          action: "skipped_already_booked",
          reason: "User already scheduled an upcoming appointment before day 40.",
        });
        continue;
      }

      // 2. Check if a reminder has already been sent for this cycle (Rule 5: don't spam)
      const alreadySent = db.notifications.some((notif) => {
        if (notif.userId !== user.id || notif.type !== "35_day_reminder") return false;
        const sentDate = new Date(notif.sentAt);
        // If sent after this last visit date, it was already handled for this cycle
        return sentDate >= lastVisit;
      });

      if (alreadySent) {
        remindersSkippedAlreadySent++;
        details.push({
          userId: user.id,
          userName: user.fullName,
          daysSinceLastVisit: diffDays,
          action: "skipped_already_sent",
          reason: "Reminder was already sent for this 35-40 day grooming cycle.",
        });
        continue;
      }

      // 3. Record an in-app reminder. External SMS/WhatsApp/email delivery is
      // not implemented in this codebase, so we do not mark it delivered.
      const channel = user.preferredChannel || "app";
      const message = `Hey ${user.fullName.split(" ")[0]}, it's been ${diffDays} days (approx. 5 weeks) since your last cut at Uptown Hair — time for a fresh look? Maintain your Style Streak (${user.styleStreak || 1} 🔥) and book your slot in 2 taps 💈`;

      const newNotif: NotificationLog = {
        id: createId("notif"),
        userId: user.id,
        type: "35_day_reminder",
        channel: "app",
        status: "pending",
        message,
        sentAt: new Date().toISOString(),
      };

      db.notifications.unshift(newNotif);
      remindersSent++;

      details.push({
        userId: user.id,
        userName: user.fullName,
        daysSinceLastVisit: diffDays,
        action: "sent",
        reason: channel === "app"
          ? "In-app reminder queued."
          : `In-app reminder queued; ${channel.toUpperCase()} delivery is not configured in this release.`,
      });
    } else {
      details.push({
        userId: user.id,
        userName: user.fullName,
        daysSinceLastVisit: diffDays,
        action: "not_due",
        reason: diffDays < 35 ? `Recent visit (${diffDays}d ago, due in ${35 - diffDays}d)` : `Past window (${diffDays}d ago)`,
      });
    }
  }

  if (remindersSent > 0) {
    writeDatabase(db);
  }

  return {
    totalUsersChecked: db.users.length,
    remindersSent,
    remindersSkippedAlreadyBooked,
    remindersSkippedAlreadySent,
    details,
  };
}

