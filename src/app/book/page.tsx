"use client";

import { Suspense, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { CalendarClock, ChevronLeft, ChevronRight, MapPin, Scissors, Sparkles } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { FadeIn } from "@/components/motion/FadeIn";
import { Button } from "@/components/ui/Button";
import {
  BookingStepIndicator,
  ServiceSelector,
  StylistSelector,
  TimeSlotPicker,
  BookingSummary,
  BookingConfirmation,
} from "@/components/booking";
import { useBookingFlow } from "@/hooks/useBookingFlow";
import { salonBrand } from "@/lib/branding";

function BookingFlowInner() {
  const searchParams = useSearchParams();
  const suggestedStyle = searchParams.get("style")?.trim();
  const {
    step,
    setStep: goToStep,
    filteredServices,
    categories,
    activeCategory,
    setActiveCategory,
    stylists,
    selectedService,
    selectService,
    selectedStylist,
    selectStylist,
    selectedDate,
    setSelectedDate,
    selectedTime,
    setSelectedTime,
    notes,
    setNotes,
    submitting,
    confirmed,
    loadingInitial,
    loadError,
    retryLoad,
    minBookingDate,
    maxBookingDate,
    maxReachedStep,
    canReview,
    busySlots,
    availabilityLoading,
    availabilityError,
    bookingError,
    submitBooking,
    services,
  } = useBookingFlow();

  const stepHeadingRefs = useRef<Record<number, HTMLHeadingElement | null>>({});
  const previousStepRef = useRef(step);
  const previousBookingErrorRef = useRef(bookingError);
  const availabilityIssue = availabilityError || bookingError;

  // Move focus to the heading of each newly shown step. A slot conflict can
  // occur while step 3 is already visible, so a new booking error moves focus
  // there too instead of leaving it on a disabled control.
  useEffect(() => {
    const stepChanged = previousStepRef.current !== step;
    const newConflict = step === 3 && Boolean(bookingError) && !previousBookingErrorRef.current;
    previousStepRef.current = step;
    previousBookingErrorRef.current = bookingError;
    if (stepChanged || newConflict) stepHeadingRefs.current[step]?.focus();
  }, [step, bookingError]);

  if (confirmed) {
    return <BookingConfirmation appointment={confirmed} />;
  }

  if (loadingInitial) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-12" role="status" aria-label="Loading booking options">
        <div className="mx-auto max-w-lg text-center">
          <div className="skeleton-shimmer mx-auto h-3 w-36 rounded" aria-hidden="true" />
          <div className="skeleton-shimmer mx-auto mt-4 h-10 w-4/5 rounded-lg" aria-hidden="true" />
          <div className="skeleton-shimmer mx-auto mt-3 h-4 w-full max-w-sm rounded" aria-hidden="true" />
        </div>
        <p className="sr-only">Loading services and available stylists</p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
          {[0, 1, 2, 3, 4, 5].map((item) => (
            <div key={item} className="rounded-2xl border border-[#2e2b26] p-5">
              <div className="skeleton-shimmer h-28 rounded-xl" />
              <div className="skeleton-shimmer mt-4 h-4 w-2/3 rounded" />
              <div className="skeleton-shimmer mt-3 h-4 w-1/2 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (loadError || services.length === 0) {
    return (
      <div className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center gap-4 px-4 text-center" role="alert">
        <CalendarClock className="h-10 w-10 text-[#ff5263]" aria-hidden="true" />
        <h1 className="text-2xl font-bold text-white">Booking is temporarily unavailable</h1>
        <p className="text-sm text-[#b7aa9c]">
          We couldn&apos;t load the salon&apos;s services right now. Please try again, or call the salon to book directly.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button variant="primary" onClick={retryLoad}>Try again</Button>
          <a href={`tel:${salonBrand.phone}`} className="inline-flex min-h-11 items-center rounded-xl border border-[#2e2b26] px-5 py-2.5 text-sm font-medium text-[#e7e5e4] transition-colors hover:border-[#d7192d]">Call the salon</a>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="text-center mb-9">
        <span className="inline-flex items-center gap-2 text-[#ff5263] text-[10px] font-semibold tracking-[.22em] uppercase mb-4">
          <span className="w-1.5 h-1.5 rounded-full bg-[#d7192d]" /> Your next great hair day
        </span>
        <h1
          className="text-4xl sm:text-5xl md:text-6xl font-semibold text-white mb-3 leading-[.98] font-display"
        >
          Let’s book your visit
        </h1>
        <p className="text-[#b7aa9c] text-sm sm:text-base max-w-lg mx-auto leading-relaxed">
          Pick your service, stylist, and a time that works for you. It takes about two minutes.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 mt-5 text-xs text-[#a99c8e]">
          <span className="inline-flex items-center gap-2"><Scissors className="w-3.5 h-3.5 text-[#ff5263]" /> {services.length} salon services</span>
          <span className="inline-flex items-center gap-2"><CalendarClock className="w-3.5 h-3.5 text-[#ff5263]" /> Choose your time</span>
          <span className="inline-flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-[#ff5263]" /> Birtamode</span>
        </div>
      </div>

      {suggestedStyle && (
        <div className="mb-6 flex items-start gap-3 rounded-lg border border-[#d7192d]/30 bg-[#d7192d]/10 p-4 text-sm text-[#e0d8cd]">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#ff5263]" aria-hidden="true" />
          <p>
            You discovered <strong className="text-[#ff5263]">{suggestedStyle}</strong>. Choose the closest service below — your stylist will refine the details with you in-chair.
          </p>
        </div>
      )}

      <nav aria-label="Booking progress" className="mb-9 rounded-lg border border-[#d7192d]/15 bg-[#141312]/60 px-2 py-4 sm:px-5">
        <BookingStepIndicator currentStep={step} maxReachedStep={maxReachedStep} onStepClick={(s) => goToStep(s)} />
      </nav>

      {/* Step 1: Select Service */}
      {step === 1 && (
        <FadeIn>
          <div className="mb-6">
            <h2 ref={(node) => { stepHeadingRefs.current[1] = node; }} tabIndex={-1} className="mb-1 text-xl font-bold text-white outline-none">1. Choose a Service</h2>
            <p className="text-xs text-stone-400">Select the grooming experience tailored to you.</p>
          </div>
          <ServiceSelector
            services={filteredServices}
            selectedService={selectedService}
            categories={categories}
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
            onSelectService={selectService}
          />
        </FadeIn>
      )}

      {/* Step 2: Select Stylist */}
      {step === 2 && (
        <FadeIn>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 ref={(node) => { stepHeadingRefs.current[2] = node; }} tabIndex={-1} className="mb-1 text-xl font-bold text-white outline-none">2. Choose Your Stylist</h2>
              <p className="text-xs text-stone-400">Select your preferred artisan or choose any available.</p>
            </div>
            <Button
              variant="ghost"
              leftIcon={<ChevronLeft className="w-4 h-4" />}
              onClick={() => goToStep(1)}
            >
              Back to Services
            </Button>
          </div>
          <StylistSelector
            stylists={stylists}
            selectedStylist={selectedStylist}
            onSelectStylist={selectStylist}
          />
        </FadeIn>
      )}

      {/* Step 3: Date & Time */}
      {step === 3 && (
        <FadeIn>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 ref={(node) => { stepHeadingRefs.current[3] = node; }} tabIndex={-1} className="mb-1 text-xl font-bold text-white outline-none">3. Select Date &amp; Time</h2>
              <p className="text-xs text-stone-400">Pick a day and time that best fits your schedule.</p>
            </div>
            <Button
              variant="ghost"
              leftIcon={<ChevronLeft className="w-4 h-4" />}
              onClick={() => goToStep(2)}
            >
              Back to Stylists
            </Button>
          </div>
          <TimeSlotPicker
            selectedDate={selectedDate}
            selectedTime={selectedTime}
            minDate={minBookingDate}
            maxDate={maxBookingDate}
            busySlots={busySlots}
            availabilityLoading={availabilityLoading}
            error={bookingError || availabilityError}
            notes={notes}
            onSelectDate={setSelectedDate}
            onSelectTime={setSelectedTime}
            onChangeNotes={setNotes}
          />
          <div className="mt-6 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-end">
            {availabilityIssue && (
              <p id="review-blocked-reason" role="alert" className="max-w-md text-xs text-[#ffb3a0]">
                {availabilityIssue} Choose a different date or time to continue.
              </p>
            )}
            <Button
              variant="primary"
              disabled={!canReview || availabilityLoading || Boolean(availabilityIssue)}
              aria-describedby={availabilityIssue ? "review-blocked-reason" : undefined}
              rightIcon={<ChevronRight className="w-4 h-4" />}
              onClick={() => goToStep(4)}
            >
              Review &amp; Confirm
            </Button>
          </div>
        </FadeIn>
      )}

      {/* Step 4: Summary & Review */}
      {step === 4 && selectedService && selectedStylist && (
        <FadeIn>
          <h2 ref={(node) => { stepHeadingRefs.current[4] = node; }} tabIndex={-1} className="sr-only">4. Review your appointment</h2>
          <BookingSummary
            service={selectedService}
            stylist={selectedStylist}
            date={selectedDate}
            time={selectedTime}
            notes={notes}
            submitting={submitting}
            onSubmit={submitBooking}
            onBack={() => goToStep(3)}
          />
        </FadeIn>
      )}
    </div>
  );
}

export default function BookPage() {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#0d0c0b] text-[#f5efe6]">
      <Navbar />
      <main className="flex-1 pt-8 pb-16">
        <Suspense fallback={null}>
          <BookingFlowInner />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
