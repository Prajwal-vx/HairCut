"use client";

import { Calendar, Clock, MessageSquare } from "lucide-react";
import { TIME_SLOTS } from "@/constants/salon";
import { Card } from "@/components/ui/Card";

interface TimeSlotPickerProps {
  selectedDate: string;
  selectedTime: string;
  minDate: string;
  maxDate: string;
  busySlots: string[];
  availabilityLoading: boolean;
  error: string | null;
  notes: string;
  onSelectDate: (date: string) => void;
  onSelectTime: (time: string) => void;
  onChangeNotes: (notes: string) => void;
}

export function TimeSlotPicker({
  selectedDate,
  selectedTime,
  minDate,
  maxDate,
  busySlots,
  availabilityLoading,
  error,
  notes,
  onSelectDate,
  onSelectTime,
  onChangeNotes,
}: TimeSlotPickerProps) {
  return (
    <div className="space-y-6">
      {/* Date Picker */}
      <Card className="">
        <div className="flex items-center gap-2 mb-3">
          <Calendar className="w-4 h-4 text-[#ff5263]" aria-hidden="true" />
          <label htmlFor="appointment-date" className="text-sm font-semibold text-white">Select Appointment Date</label>
        </div>
        <input
          id="appointment-date"
          type="date"
          min={minDate}
          max={maxDate}
          value={selectedDate}
          aria-describedby="appointment-date-help"
          onChange={(e) => onSelectDate(e.target.value)}
          className="w-full rounded-lg border border-[#2e2b26] bg-[#1e1c19] px-4 py-3 text-sm text-white transition-colors focus:border-[#d7192d] focus:outline-none"
        />
        <p id="appointment-date-help" className="mt-2 text-[11px] text-stone-500">Bookings are available from {minDate} through {maxDate}.</p>
      </Card>

      {/* Time Slot Grid */}
      <Card className="">
        <div className="flex items-center gap-2 mb-3">
          <Clock className="w-4 h-4 text-[#ff5263]" aria-hidden="true" />
          <h4 id="time-slot-heading" className="text-sm font-semibold text-white">Select Time Slot</h4>
        </div>
        {error && (
          <p id="availability-error" role="alert" className="mb-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">
            {error}
          </p>
        )}
        {!selectedDate && (
          <p className="mb-3 text-xs text-[#a99c8e]">Choose a date above to see unavailable times.</p>
        )}
        <div
          role="group"
          aria-labelledby="time-slot-heading"
          aria-describedby={error ? "availability-error" : undefined}
          aria-busy={availabilityLoading}
          className="grid grid-cols-2 min-[400px]:grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2"
        >
          {TIME_SLOTS.map((slot) => {
            const isSelected = selectedTime === slot;
            const isBusy = busySlots.includes(slot);
            const isDisabled = !selectedDate || availabilityLoading || isBusy;

            return (
              <button
                key={slot}
                type="button"
                onClick={() => onSelectTime(slot)}
                disabled={isDisabled}
                aria-pressed={isSelected}
                aria-label={`${slot}${isBusy ? ", already booked" : ""}`}
                className={`min-h-[44px] py-2.5 px-1.5 text-xs font-medium rounded-lg border transition-all text-center flex items-center justify-center active:scale-95 disabled:cursor-not-allowed ${
                  isBusy
                    ? "bg-[#241618] text-stone-500 border-red-500/20 line-through"
                    : isSelected
                    ? "bg-[#d7192d] text-[#141312] border-[#d7192d] font-semibold"
                    : "bg-[#1e1c19] text-stone-300 border-[#2e2b26] hover:border-[#d7192d]/40 hover:text-white disabled:hover:border-[#2e2b26] disabled:hover:text-stone-300"
                }`}
              >
                {slot}
              </button>
            );
          })}
        </div>
        {availabilityLoading && (
          <p role="status" aria-live="polite" className="mt-3 text-xs text-[#a99c8e]">Checking live availability…</p>
        )}
        {!availabilityLoading && selectedDate && !error && (
          <p className="mt-3 text-[11px] text-stone-500">Struck-through times are already held by the salon.</p>
        )}
      </Card>

      {/* Special Requests */}
      <Card className="">
        <div className="flex items-center gap-2 mb-3">
          <MessageSquare className="w-4 h-4 text-[#ff5263]" aria-hidden="true" />
          <label htmlFor="appointment-notes" className="text-sm font-semibold text-white">Special Requests or Preferences (Optional)</label>
        </div>
        <textarea
          id="appointment-notes"
          rows={3}
          maxLength={500}
          value={notes}
          onChange={(e) => onChangeNotes(e.target.value)}
          aria-describedby="appointment-notes-count"
          placeholder="E.g., Low fade on sides, keeping the top natural, scalp sensitivity..."
          className="w-full resize-none rounded-lg border border-[#2e2b26] bg-[#1e1c19] p-3 text-sm text-white transition-colors placeholder:text-stone-600 focus:border-[#d7192d] focus:outline-none"
        />
        <p id="appointment-notes-count" className="mt-1 text-right text-[11px] text-stone-500">
          {notes.length}/500
        </p>
      </Card>
    </div>
  );
}
