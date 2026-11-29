"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check, Calendar, Clock, User, Scissors } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { formatCurrency } from "@/lib/utils";
import type { ConfirmedAppointment } from "@/services/appointmentService";

interface BookingConfirmationProps {
  appointment: ConfirmedAppointment;
}

export function BookingConfirmation({ appointment }: BookingConfirmationProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Moving focus to the result announces the outcome and avoids leaving keyboard
  // users stranded where the submit button used to be.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16" role="status">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full text-center"
      >
        <div className="w-20 h-20 rounded-full bg-[#d7192d]/20 border-2 border-[#d7192d] flex items-center justify-center mx-auto mb-6 shadow-xl shadow-[#d7192d]/15">
          {appointment.status === "pending" ? <Clock className="w-10 h-10 text-[#ff5263]" /> : <Check className="w-10 h-10 text-[#ff5263]" />}
        </div>

        <h2 ref={headingRef} tabIndex={-1} className="text-3xl font-bold text-white mb-2 outline-none font-display">
          {appointment.status === "pending" ? "Request received" : "Booking confirmed"}
        </h2>
        <p className="text-sm text-stone-400 mb-6">
          {appointment.status === "pending"
            ? "Your preferred time has been sent to the salon. It is not confirmed yet; we’ll update your account as soon as the team responds."
            : "Your reservation is confirmed. We look forward to seeing you at Uptown Hair."}
        </p>

        <Card className="text-left space-y-3 mb-6 bg-[#141312]">
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 text-stone-400">
              <Scissors className="w-4 h-4 text-[#ff5263]" />
              Service
            </span>
            <span className="font-semibold text-white">{appointment.serviceName || "Service"}</span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 text-stone-400">
              <User className="w-4 h-4 text-[#ff5263]" />
              Stylist
            </span>
            <span className="font-medium text-white">{appointment.stylistName || "Stylist"}</span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 text-stone-400">
              <Calendar className="w-4 h-4 text-[#ff5263]" />
              Date
            </span>
            <span className="font-medium text-white">{appointment.visitDate}</span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 text-stone-400">
              <Clock className="w-4 h-4 text-[#ff5263]" />
              Time
            </span>
            <span className="font-medium text-white">{appointment.timeSlot}</span>
          </div>

          <div className="pt-2 border-t border-[#2e2b26] flex items-center justify-between text-sm">
            <span className="text-stone-400">Service fee</span>
            <span className="font-bold text-[#ff5263]">{formatCurrency(appointment.amountPaid)}</span>
          </div>
        </Card>

        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/dashboard"
            className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-[#d7192d] px-5 py-2.5 text-sm font-semibold text-[#141312] transition-colors hover:bg-[#a30e21]"
          >
            View in Dashboard
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl border border-[#2e2b26] bg-[#1e1c19] px-5 py-2.5 text-sm font-medium text-[#e7e5e4] transition-colors hover:border-[#d7192d]"
          >
            Back to Home
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

