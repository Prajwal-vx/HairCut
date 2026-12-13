"use client";

import { Scissors, User, Calendar, Check } from "lucide-react";

interface StepIndicatorProps {
  currentStep: number;
  maxReachedStep: number;
  onStepClick: (step: number) => void;
}

const STEPS = [
  { step: 1, label: "Service", icon: Scissors },
  { step: 2, label: "Stylist", icon: User },
  { step: 3, label: "Date & Time", icon: Calendar },
  { step: 4, label: "Review", icon: Check },
];

export function BookingStepIndicator({ currentStep, maxReachedStep, onStepClick }: StepIndicatorProps) {
  return (
    <ol aria-label="Booking steps" className="flex flex-wrap items-center justify-start gap-2 md:gap-4">
      {STEPS.map(({ step, label, icon: Icon }) => {
        const isCompleted = currentStep > step;
        const isActive = currentStep === step;
        const canVisit = step <= maxReachedStep;

        return (
          <li key={step} className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => canVisit && onStepClick(step)}
              disabled={!canVisit}
              aria-current={isActive ? "step" : undefined}
              aria-label={`${label}${isActive ? ", current step" : isCompleted ? ", completed, go back to this step" : canVisit ? ", go to this step" : ", upcoming"}`}
              className={`flex min-h-11 items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                isActive
                  ? "bg-[#d7192d] text-[#141312] font-semibold"
                  : canVisit
                  ? "bg-[#282522] text-[#ff5263] hover:bg-[#34302c] cursor-pointer"
                  : "bg-[#1e1c19] text-stone-500 cursor-not-allowed"
              }`}
            >
              <span
                aria-hidden="true"
                className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                  isActive
                    ? "bg-[#141312] text-[#ff5263]"
                    : canVisit
                    ? "bg-[#d7192d] text-[#141312]"
                    : "bg-[#282522] text-stone-500"
                }`}
              >
                {isCompleted ? <Check className="h-3 w-3" /> : step}
              </span>
              <Icon className="h-3.5 w-3.5 hidden sm:inline" aria-hidden="true" />
              <span>{label}</span>
            </button>
            {step < 4 && <div aria-hidden="true" className="hidden h-[1px] w-4 bg-[#2e2b26] sm:block sm:w-8" />}
          </li>
        );
      })}
    </ol>
  );
}
