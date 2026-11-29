"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { salonService } from "@/services/salonService";
import { appointmentService, ConfirmedAppointment } from "@/services/appointmentService";
import { ClientApiError } from "@/services/apiClient";
import { VALID_TIME_SLOTS } from "@/constants/salon";
import { getSalonDateString } from "@/lib/salon-dates";
import { useAuth } from "@/context/AuthContext";
import { useToastActions } from "@/context/ToastContext";
import type { Service, Stylist } from "@/lib/types";

interface AvailabilityState {
  key: string;
  busySlots: string[];
  error: string | null;
  loading: boolean;
}

export function useBookingFlow() {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToastActions();

  const [step, setStep] = useState(1);
  const [maxReachedStep, setMaxReachedStep] = useState(1);
  const [services, setServices] = useState<Service[]>([]);
  const [stylists, setStylists] = useState<Stylist[]>([]);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedStylist, setSelectedStylist] = useState<Stylist | "any" | null>(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<ConfirmedAppointment | null>(null);
  const [activeCategory, setActiveCategory] = useState("All");
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [availability, setAvailability] = useState<AvailabilityState | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);

  const minBookingDate = getSalonDateString(1);
  const maxBookingDate = getSalonDateString(180);
  const selectedStylistId = selectedStylist === "any" ? "any" : selectedStylist?.id;
  const availabilityKey = selectedDate && selectedStylistId ? `${selectedDate}|${selectedStylistId}` : "";
  const isAvailabilityCurrent = Boolean(availability && availability.key === availabilityKey);
  const busySlots = availability && availability.key === availabilityKey && !availability.error ? availability.busySlots : [];
  const availabilityError = availability && availability.key === availabilityKey ? availability.error : null;
  const availabilityLoading = Boolean(availabilityKey && step === 3 && (!isAvailabilityCurrent || (availability && availability.loading)));

  const goToStep = useCallback((nextStep: number) => {
    setStep(nextStep);
    setMaxReachedStep((current) => Math.max(current, nextStep));
  }, []);

  // Fetch initial services & stylists
  useEffect(() => {
    let ignore = false;

    async function loadData() {
      try {
        const [servRes, stylRes] = await Promise.all([
          salonService.getServices(),
          salonService.getStylists(),
        ]);

        if (ignore) return;
        setServices(servRes.services || []);
        setStylists(stylRes.stylists || []);

        // A guest who signs in mid-flow returns here with their selections.
        type BookingDraft = {
          serviceId?: string;
          stylistId?: string;
          date?: string;
          time?: string;
          notes?: string;
        };
        let draft: BookingDraft | null = null;
        try {
          const raw = window.sessionStorage.getItem("haircut-booking-draft");
          if (raw) {
            draft = JSON.parse(raw) as BookingDraft;
            window.sessionStorage.removeItem("haircut-booking-draft");
          }
        } catch {
          // Ignore unavailable storage and continue with a fresh flow.
        }

        if (draft) {
          const draftService = servRes.services.find((service) => service.id === draft?.serviceId);
          const draftStylist =
            draft?.stylistId === "any"
              ? "any"
              : stylRes.stylists.find((stylist) => stylist.id === draft?.stylistId && stylist.active) || null;
          const validDate = typeof draft?.date === "string" && draft.date >= minBookingDate && draft.date <= maxBookingDate;
          const validTime = typeof draft?.time === "string" && VALID_TIME_SLOTS.has(draft.time);
          const canReview = Boolean(draftService && draftStylist && validDate && validTime);

          setSelectedService(draftService || null);
          setSelectedStylist(draftStylist);
          setSelectedDate(validDate ? draft?.date || "" : "");
          setSelectedTime(validTime ? draft?.time || "" : "");
          setNotes(draft?.notes || "");

          const restoredStep = canReview ? 4 : draftService ? 2 : 1;
          goToStep(restoredStep);
          setMaxReachedStep(restoredStep);
        } else if (searchParams) {
          const preServiceId = searchParams.get("service");
          if (preServiceId) {
            const found = servRes.services.find((s) => s.id === preServiceId);
            if (found) {
              setSelectedService(found);
              goToStep(2);
              setMaxReachedStep(2);
            }
          }

          const preStylistId = searchParams.get("stylist");
          if (preStylistId) {
            const found = stylRes.stylists.find((s) => s.id === preStylistId && s.active);
            if (found) setSelectedStylist(found);
          }
        }
      } catch {
        if (!ignore) {
          setLoadError(true);
          toast.error("We couldn't load salon options. Please try again.");
        }
      } finally {
        if (!ignore) setLoadingInitial(false);
      }
    }

    void loadData();

    return () => {
      ignore = true;
    };
  }, [searchParams, toast, reloadKey, goToStep, minBookingDate, maxBookingDate]);

  // Check which slots are already held before the customer confirms a time.
  // The keyed result is ignored whenever the selected date or stylist changes.
  useEffect(() => {
    if (step !== 3 || !availabilityKey || !selectedStylistId) return;

    let ignore = false;
    const key = availabilityKey;
    fetch(`/api/appointments/availability?date=${encodeURIComponent(selectedDate)}&stylistId=${encodeURIComponent(selectedStylistId)}`, {
      credentials: "include",
    })
      .then((response) => {
        if (!response.ok) throw new Error("Availability check failed");
        return response.json();
      })
      .then((data: { busySlots?: unknown }) => {
        if (!ignore) {
          const slots = Array.isArray(data.busySlots)
            ? data.busySlots.filter((slot): slot is string => typeof slot === "string")
            : [];
          setAvailability({ key, busySlots: slots, error: null, loading: false });
        }
      })
      .catch(() => {
        if (!ignore) {
          setAvailability({
            key,
            busySlots: [],
            error: "We couldn’t check live availability. Please confirm with the salon.",
            loading: false,
          });
        }
      });

    return () => {
      ignore = true;
    };
  }, [step, availabilityKey, selectedDate, selectedStylistId]);

  const retryLoad = useCallback(() => {
    setLoadError(false);
    setLoadingInitial(true);
    setReloadKey((key) => key + 1);
  }, []);

  const updateSelectedDate = useCallback((date: string) => {
    setSelectedDate(date);
    setBookingError(null);
  }, []);

  const updateSelectedTime = useCallback((time: string) => {
    setSelectedTime(time);
    setBookingError(null);
  }, []);

  const selectService = useCallback((service: Service) => {
    setSelectedService(service);
    // A new service invalidates any previously chosen stylist/date/time.
    setSelectedStylist(null);
    setSelectedDate("");
    setSelectedTime("");
    setBookingError(null);
    setMaxReachedStep(2);
    goToStep(2);
  }, [goToStep]);

  const selectStylist = useCallback((stylist: Stylist | "any") => {
    setSelectedStylist(stylist);
    setSelectedDate("");
    setSelectedTime("");
    setBookingError(null);
    setMaxReachedStep(3);
    goToStep(3);
  }, [goToStep]);

  const submitBooking = useCallback(async () => {
    if (!user) {
      toast.info("Please sign in or create an account to book your appointment.", "Sign In Required");
      try {
        window.sessionStorage.setItem(
          "haircut-booking-draft",
          JSON.stringify({
            serviceId: selectedService?.id,
            stylistId: selectedStylist === "any" ? "any" : selectedStylist?.id,
            date: selectedDate,
            time: selectedTime,
            notes,
          })
        );
      } catch {
        // Storage may be blocked; the user can still sign in and start again.
      }
      router.push("/auth?next=%2Fbook");
      return;
    }

    if (!selectedService || !selectedStylist || !selectedDate || !selectedTime) {
      toast.error("Please complete all booking steps.");
      return;
    }

    setSubmitting(true);
    setBookingError(null);
    try {
      const stylistId = selectedStylist === "any" ? "any" : selectedStylist.id;
      const res = await appointmentService.createAppointment({
        stylistId,
        serviceId: selectedService.id,
        visitDate: selectedDate,
        timeSlot: selectedTime,
        notes: notes.trim() || undefined,
      });

      setConfirmed(res.appointment);
      toast.success("Your request was sent to the salon. We’ll let you know when it’s confirmed.", "Request received");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Booking failed. Please try another slot.";
      if (err instanceof ClientApiError && (err.status === 409 || err.code === "SLOT_CONFLICT")) {
        setBookingError(msg);
        goToStep(3);
      }
      toast.error(msg, "Booking Error");
    } finally {
      setSubmitting(false);
    }
  }, [user, selectedService, selectedStylist, selectedDate, selectedTime, notes, toast, router, goToStep]);

  const canReview = Boolean(
    selectedService && selectedStylist && selectedDate >= minBookingDate && selectedDate <= maxBookingDate && VALID_TIME_SLOTS.has(selectedTime)
  );

  const categories = ["All", ...Array.from(new Set(services.map((s) => s.category)))];
  const filteredServices =
    activeCategory === "All" ? services : services.filter((s) => s.category === activeCategory);

  return {
    step,
    setStep: goToStep,
    maxReachedStep,
    services,
    filteredServices,
    categories,
    activeCategory,
    setActiveCategory,
    stylists,
    selectedService,
    setSelectedService,
    selectService,
    selectedStylist,
    setSelectedStylist,
    selectStylist,
    selectedDate,
    setSelectedDate: updateSelectedDate,
    selectedTime,
    setSelectedTime: updateSelectedTime,
    notes,
    setNotes,
    submitting,
    confirmed,
    loadingInitial,
    loadError,
    retryLoad,
    minBookingDate,
    maxBookingDate,
    canReview,
    busySlots,
    availabilityLoading,
    availabilityError,
    bookingError,
    submitBooking,
  };
}
