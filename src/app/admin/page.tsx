"use client";
import React, { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Users,
  Calendar,
  Image as ImageIcon,
  Bell,
  BarChart3,
  Check,
  X,
  Trash2,
  Upload,
  Play,
  ArrowLeft,
  Sparkles,
  Eye,
  Crown,
  Settings,
  Clock3,
  Mail,
  Phone,
  Flame,
  Star,
  Send,
  LoaderCircle,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import Navbar from "@/components/layout/Navbar";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { formatCurrency } from "@/lib/utils";
import type { AppointmentStatus, GalleryCategory } from "@/lib/types";
import { Modal } from "@/components/ui/Modal";
import type {
  AdminStatsData,
  AdminTab,
  AppointmentItem,
  ClientStat,
  GalleryPhotoItem,
  ReminderResultData,
} from "@/types";

function AdminContent() {
  const { user, loading } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [stats, setStats] = useState<AdminStatsData | null>(null);
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [gallery, setGallery] = useState<GalleryPhotoItem[]>([]);
  const [galleryFilter, setGalleryFilter] = useState<"all" | "home">("all");
  const [reminderResult, setReminderResult] = useState<ReminderResultData | null>(null);
  const [runningReminders, setRunningReminders] = useState(false);
  const [photoForm, setPhotoForm] = useState({
    imageUrl: "",
    caption: "",
    category: "Haircut" as GalleryCategory,
    showOnHome: true,
    aspectRatio: "portrait" as "square" | "portrait" | "landscape" | "wide",
  });
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [updatingApt, setUpdatingApt] = useState<string | null>(null);
  const [togglingHomeId, setTogglingHomeId] = useState<string | null>(null);
  const [selectedClient, setSelectedClient] = useState<ClientStat | null>(null);
  const [newRequestNotice, setNewRequestNotice] = useState<AppointmentItem | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const knownPendingIds = useRef<Set<string> | null>(null);
  const refreshInFlight = useRef({ stats: false, appointments: false });

  const isAuthorized = user && (user.role === "ADMIN" || user.role === "OWNER");
  const isOwner = user?.role === "OWNER";

  // Additional check: verify email is in admin whitelist for Google OAuth users
  const isAdminWhitelisted = user?.isAdmin === true;

  const loadStats = useCallback(async () => {
    if (refreshInFlight.current.stats) return;
    refreshInFlight.current.stats = true;
    try {
      const res = await fetch("/api/admin/stats", { credentials: "include" });
      if (!res.ok) throw new Error("Stats request failed");
      const data = await res.json();
      setStats(data);
    } catch {
      setLoadError(true);
    } finally {
      refreshInFlight.current.stats = false;
    }
  }, []);

  const loadAppointments = useCallback(async () => {
    if (refreshInFlight.current.appointments) return;
    refreshInFlight.current.appointments = true;
    try {
      const res = await fetch("/api/appointments", { credentials: "include" });
      if (!res.ok) throw new Error("Appointments request failed");
      const data = await res.json();
      const nextAppointments: AppointmentItem[] = (data.appointments || []).sort((a: AppointmentItem, b: AppointmentItem) => Number(b.status === "pending") - Number(a.status === "pending") || a.visitDate.localeCompare(b.visitDate));
      const pending = nextAppointments.filter((appointment) => appointment.status === "pending");
      if (knownPendingIds.current) {
        const newRequest = pending.find((appointment) => !knownPendingIds.current?.has(appointment.id));
        if (newRequest) setNewRequestNotice(newRequest);
      }
      knownPendingIds.current = new Set(pending.map((appointment) => appointment.id));
      setAppointments(nextAppointments);
    } catch {
      setLoadError(true);
    } finally {
      refreshInFlight.current.appointments = false;
    }
  }, []);

  const loadGallery = useCallback(async () => {
    try {
      const res = await fetch("/api/gallery");
      if (!res.ok) throw new Error("Gallery request failed");
      const data = await res.json();
      setGallery(data.photos || []);
    } catch {
      setLoadError(true);
    }
  }, []);

  const retryLoad = useCallback(async () => {
    setLoadError(false);
    await Promise.all([loadStats(), loadAppointments(), loadGallery()]);
  }, [loadStats, loadAppointments, loadGallery]);

  useEffect(() => {
    if (!loading) {
      // Check if user is authorized: either traditional auth with ADMIN/OWNER role
      // OR Google OAuth user with admin whitelist flag
      const authorized = isAuthorized || isAdminWhitelisted;
      if (!user) {
        router.push("/auth");
      } else if (!authorized) {
        router.push("/dashboard");
      }
    }
  }, [user, loading, isAuthorized, isAdminWhitelisted, router]);

  useEffect(() => {
    if (isAuthorized || isAdminWhitelisted) {
      queueMicrotask(() => {
        void Promise.all([loadStats(), loadAppointments(), loadGallery()]);
      });
    }
  }, [isAuthorized, isAdminWhitelisted, loadStats, loadAppointments, loadGallery]);

  useEffect(() => {
    if (!(isAuthorized || isAdminWhitelisted)) return;
    const refresh = () => {
      if (document.visibilityState === "visible") {
        void loadAppointments();
        void loadStats();
      }
    };
    const timer = window.setInterval(refresh, 10000);
    const onVisibilityChange = () => { if (document.visibilityState === "visible") refresh(); };
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("focus", refresh);
    };
  }, [isAuthorized, isAdminWhitelisted, loadAppointments, loadStats]);

  const updateAppointment = async (id: string, status: AppointmentStatus) => {
    setUpdatingApt(id);
    try {
      const response = await fetch("/api/appointments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ appointmentId: id, status }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        toast.error(data?.error || "Could not update this appointment. Please try again.", "Update failed");
        return;
      }
      setNewRequestNotice((notice) => notice?.id === id ? null : notice);
      await loadAppointments();
      await loadStats();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update this appointment. Please try again.",
        "Update failed"
      );
    } finally {
      setUpdatingApt(null);
    }
  };

  const openClientActivity = (userId: string) => {
    const client = stats?.clients.find((item) => item.id === userId);
    if (client) setSelectedClient(client);
    else setTab("clients");
  };

  const toggleShowOnHome = async (photo: GalleryPhotoItem) => {
    setTogglingHomeId(photo.id);
    const newStatus = !photo.showOnHome;
    try {
      const response = await fetch(`/api/gallery/${photo.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ showOnHome: newStatus }),
      });
      if (!response.ok) throw new Error("Could not update this photo. Please try again.");
      setGallery((prev) =>
        prev.map((p) => (p.id === photo.id ? { ...p, showOnHome: newStatus } : p))
      );
      toast.success(newStatus ? "Photo added to the home page." : "Photo removed from the home page.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update this photo.");
    } finally {
      setTogglingHomeId(null);
    }
  };

  const runReminders = async () => {
    setRunningReminders(true);
    try {
      const res = await fetch("/api/cron/reminders", {
        method: "POST",
        credentials: "include",
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        throw new Error(data?.error || "The reminder scan could not be completed.");
      }
      setReminderResult(data.result);
      toast.success("Reminder scan complete.", "Done");
      await loadStats();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Please try again.", "Scan failed");
    } finally {
      setRunningReminders(false);
    }
  };

  const uploadPhoto = async () => {
    if (!photoForm.imageUrl || !photoForm.caption) return;
    setUploading(true);
    try {
      const res = await fetch("/api/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(photoForm),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "The photo could not be published.");
      }
      setUploadSuccess(true);
      setPhotoForm({
        imageUrl: "",
        caption: "",
        category: "Haircut",
        showOnHome: true,
        aspectRatio: "portrait",
      });
      await loadGallery();
      setTimeout(() => setUploadSuccess(false), 3000);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Please try again.", "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const deletePhoto = async (id: string) => {
    setDeleteTargetId(null);
    try {
      const res = await fetch(`/api/gallery/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "Failed to delete photo.");
      toast.success("Photo removed from the gallery.", "Deleted");
      await loadGallery();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Please try again.", "Delete failed");
    }
  };

  if (loading || !user) {
    return (
      <main className="min-h-screen px-4 pt-32" role="status" aria-busy="true">
        <p className="text-sm text-[#b7aa9c]">Checking your access…</p>
      </main>
    );
  }

  if (!isAuthorized && !isAdminWhitelisted) {
    return (
      <main className="min-h-screen px-4 pt-32" role="alert">
        <div className="mx-auto max-w-lg rounded-2xl border border-[#6b493b] bg-[#211713] p-6 text-center">
          <h1 className="font-display text-2xl font-bold text-white">Admin access required</h1>
          <p className="mt-3 text-sm text-[#d0c5b9]">Your account does not have permission to view this portal.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/dashboard" className="inline-flex min-h-11 items-center rounded-lg bg-[#d7192d] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#a30e21]">Back to my account</Link>
            <Link href="/" className="inline-flex min-h-11 items-center rounded-lg border border-[#51483e] px-5 py-2.5 text-sm font-semibold text-[#d0c5b9] hover:border-[#d7192d]">Go home</Link>
          </div>
        </div>
      </main>
    );
  }

  const homePhotosCount = gallery.filter((p) => p.showOnHome).length;
  const filteredGallery =
    galleryFilter === "home" ? gallery.filter((p) => p.showOnHome) : gallery;

  const tabItems: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "appointments", label: stats?.pendingCount ? `Requests (${stats.pendingCount})` : "Appointments", icon: Calendar },
    { id: "clients", label: "Clients", icon: Users },
    { id: "gallery", label: isOwner ? "Owner Lookbook Studio" : "Gallery Studio", icon: ImageIcon },
    { id: "reminders", label: "Reminder Engine", icon: Bell },
  ];

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex = index;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % tabItems.length;
    else if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabItems.length) % tabItems.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = tabItems.length - 1;
    else return;

    event.preventDefault();
    const nextTab = tabItems[nextIndex];
    setTab(nextTab.id);
    document.getElementById(`tab-${nextTab.id}`)?.focus();
  };

  return (
    <main className="min-h-screen pb-16">
      <section className="pt-28 px-4">
        <div className="max-w-7xl mx-auto">
          {loadError && (
            <div role="alert" className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#6b493b] bg-[#211713] px-4 py-3 text-sm text-[#f3c9c9]">
              <span>Some admin data could not be refreshed. The last loaded information may be out of date.</span>
              <button type="button" onClick={() => void retryLoad()} className="min-h-11 rounded-lg border border-[#ff5263]/50 px-4 py-2 font-semibold text-[#ffb3a0] hover:bg-[#ff5263]/10">Retry</button>
            </div>
          )}
          {/* Top banner */}
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`text-xs font-semibold tracking-[0.25em] uppercase px-3 py-1 rounded-full border ${
                    isOwner
                      ? "bg-[#d7192d]/20 text-[#ff5263] border-[#d7192d]/40"
                      : "bg-[#ff5263]/20 text-[#ff5263] border-[#ff5263]/40"
                  }`}
                >
                  {isOwner ? <><Crown className="h-3 w-3" aria-hidden="true" /> Salon Owner Control Center</> : <><Settings className="h-3 w-3" aria-hidden="true" /> Salon Staff Administration</>}
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-white mt-2 font-display">
                {isOwner ? "Owner Executive Portal" : "Salon Operations Dashboard"}
              </h1>
              <p className="mt-1 break-words text-xs text-[#8e8479]">
                Logged in as: <span className="font-medium text-white">{user.fullName}</span>{" "}
                <span className="break-all">({user.email})</span> ·{" "}
                {isOwner ? "Full Owner Privileges & Homepage Lookbook Curation Enabled" : "Staff Operations"}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="flex items-center gap-2 border border-[#2e2b26] text-[#b0a090] px-4 py-2 rounded-xl text-sm hover:border-[#d7192d] hover:text-[#ff5263] transition-colors w-fit"
              >
                <ArrowLeft className="w-4 h-4" /> View Public Site
              </Link>
            </div>
          </div>

          {/* Tabs */}
          <div role="tablist" aria-label="Admin sections" className="mb-8 flex gap-1 overflow-x-auto rounded-lg border border-[#2e2b26] bg-[#141312] p-1">
            {tabItems.map((t, index) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                id={`tab-${t.id}`}
                aria-selected={tab === t.id}
                aria-controls={`panel-${t.id}`}
                tabIndex={tab === t.id ? 0 : -1}
                onClick={() => setTab(t.id)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                className={`flex min-h-11 items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all flex-shrink-0 ${
                  tab === t.id ? "bg-[#d7192d] font-bold text-[#141312]" : "text-[#b7aa9c] hover:text-[#e0d8cd]"
                }`}
              >
                <t.icon className="w-4 h-4" aria-hidden="true" />
                {t.label}
              </button>
            ))}
          </div>

          {newRequestNotice && (
            <div role="status" className="mb-6 flex flex-col gap-3 rounded-xl border border-[#d7192d]/50 bg-[#d7192d]/10 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 rounded-full bg-[#d7192d]/15 p-2 text-[#ff5263]"><Bell className="h-4 w-4" /></span>
                <div><p className="text-sm font-semibold text-white">New appointment request</p><p className="mt-1 text-xs text-[#d0c5b9]">{newRequestNotice.userName} · {newRequestNotice.serviceName} · {newRequestNotice.visitDate} at {newRequestNotice.timeSlot}</p></div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setTab("appointments");
                  setNewRequestNotice(null);
                  window.requestAnimationFrame(() => document.getElementById("panel-appointments")?.focus());
                }}
                className="min-h-11 rounded-md bg-[#d7192d] px-4 py-2 text-sm font-semibold text-[#141312] hover:bg-[#a30e21]"
              >
                Review request
              </button>
            </div>
          )}

          <div id="panel-overview" role="tabpanel" aria-labelledby="tab-overview" tabIndex={0} hidden={tab !== "overview"} className="outline-none">
          {/* TAB 1: OVERVIEW */}
          {tab === "overview" && stats && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
                {[
                  { label: "Total Registered Clients", value: stats.totalClients, color: "#d7192d" },
                  { label: "Awaiting Confirmation", value: stats.pendingCount, color: "#d5a95f" },
                  { label: "Confirmed Appointments", value: stats.upcomingCount, color: "#d7192d" },
                  { label: "Completed Transformations", value: stats.completedCount, color: "#d7192d" },
                  { label: "Repeat Client Rate", value: `${stats.repeatRate}%`, color: "#ff5263" },
                ].map((s) => (
                  <div key={s.label} className="glass-card rounded-lg p-5">
                    <p className="text-[#78716c] text-xs mb-1">{s.label}</p>
                    <p className="text-3xl font-bold font-display" style={{ color: s.color }}>
                      {s.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid lg:grid-cols-3 gap-4">
                <div className="glass-card rounded-lg p-5">
                  <p className="text-[#78716c] text-xs mb-1">Total Revenue Collected</p>
                  <p className="text-2xl font-bold text-[#ff5263] font-display">
                    {formatCurrency(stats.totalRevenue)}
                  </p>
                </div>
                <div className="glass-card rounded-lg p-5">
                  <p className="text-[#78716c] text-xs mb-1">Most Booked Service</p>
                  <p className="text-white font-semibold text-lg">{stats.topService}</p>
                </div>
                <div className="glass-card rounded-lg p-5">
                  <p className="text-[#78716c] text-xs mb-1">Clients Due for 35-Day Reminder</p>
                  <p className="text-2xl font-bold text-[#ff5263] font-display">
                    {stats.usersNeedingReminderCount}
                  </p>
                  {stats.usersNeedingReminderCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setTab("reminders");
                        window.requestAnimationFrame(() => document.getElementById("tab-reminders")?.focus());
                      }}
                      className="mt-1 text-xs font-semibold text-[#ff5263] hover:underline"
                    >
                      Review &amp; Run Scan →
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
          </div>

          <div id="panel-appointments" role="tabpanel" aria-labelledby="tab-appointments" tabIndex={0} hidden={tab !== "appointments"} className="outline-none">
          {/* TAB 2: APPOINTMENTS */}
          {tab === "appointments" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div><h2 className="text-xl font-bold text-white">Appointment requests</h2><p className="mt-1 text-xs text-[#a99c8e]">New requests refresh automatically. Confirm a time before it is booked.</p></div>
                <span className="text-xs text-[#d5a95f]">{appointments.filter((appointment) => appointment.status === "pending").length} awaiting review</span>
              </div>
              {/* Mobile Card View */}
              <div className="md:hidden space-y-3">
                {appointments.map((apt) => (
                  <div key={`mobile-${apt.id}`} className="space-y-3 rounded-lg border border-[#2e2b26] bg-[#141312] p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <button type="button" onClick={() => openClientActivity(apt.userId)} className="text-left font-semibold text-[#e0d8cd] underline-offset-2 hover:text-[#ff5263] hover:underline">
                          {apt.userName || "Client"}
                        </button>
                        <p className="text-xs text-[#ff5263] font-medium">{apt.serviceName}</p>
                      </div>
                      <span
                        className={`text-[10px] px-2.5 py-1 rounded-full font-semibold shrink-0 ${
                          apt.status === "pending"
                            ? "bg-amber-950/50 text-amber-300 border border-amber-800/50"
                            : apt.status === "upcoming"
                            ? "bg-[#d7192d]/20 text-[#ff5263]"
                            : apt.status === "completed"
                            ? "bg-green-950/60 text-green-400 border border-green-800/40"
                            : apt.status === "cancelled" || apt.status === "declined"
                            ? "bg-red-950/60 text-red-400 border border-red-800/40"
                            : "bg-[#78716c]/20 text-[#78716c]"
                        }`}
                      >
                        {apt.status === "upcoming" ? "Confirmed" : apt.status === "pending" ? "Awaiting confirmation" : apt.status === "declined" ? "Declined" : apt.status === "no-show" ? "No-show" : apt.status}
                      </span>
                    </div>

                    {apt.notes && (
                      <p className="rounded-lg bg-[#1a1816] p-2 text-xs text-[#a99c8e]">
                        <span className="text-[#78716c] font-medium">Note:</span> {apt.notes}
                      </p>
                    )}

                    <div className="grid grid-cols-2 gap-2 text-xs border-t border-[#2e2b26]/50 pt-2 text-[#78716c]">
                      <div>
                        <span className="text-[#a99c8e] block">Stylist:</span>
                        <span className="text-white font-medium">{apt.stylistName}</span>
                      </div>
                      <div>
                        <span className="text-[#a99c8e] block">Slot:</span>
                        <span className="text-white font-medium">{apt.visitDate} ({apt.timeSlot})</span>
                      </div>
                      <div>
                        <span className="text-[#a99c8e] block">Amount:</span>
                        <span className="text-[#ff5263] font-semibold">{formatCurrency(apt.amountPaid)}</span>
                      </div>
                    </div>

                    {(apt.status === "pending" || apt.status === "upcoming") && (
                      <div className="border-t border-[#2e2b26]/50 pt-3">
                        {apt.status === "pending" && (
                          <div className="flex gap-2">
                            <button type="button" onClick={() => updateAppointment(apt.id, "upcoming")} disabled={updatingApt === apt.id} aria-label={`Confirm appointment for ${apt.userName || "client"} on ${apt.visitDate} at ${apt.timeSlot}`} className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#d7192d] px-3 py-2 text-xs font-semibold text-[#141312] hover:bg-[#a30e21] active:scale-95 disabled:opacity-50"><Check className="h-4 w-4" aria-hidden="true" /> Confirm</button>
                            <button type="button" onClick={() => updateAppointment(apt.id, "declined")} disabled={updatingApt === apt.id} aria-label={`Decline appointment for ${apt.userName || "client"} on ${apt.visitDate} at ${apt.timeSlot}`} className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg border border-red-800 px-3 py-2 text-xs text-red-300 hover:bg-red-950/40 active:scale-95 disabled:opacity-50"><X className="h-4 w-4" aria-hidden="true" /> Decline</button>
                          </div>
                        )}
                        {apt.status === "upcoming" && (
                          <div className="flex gap-2">
                            <button type="button" onClick={() => updateAppointment(apt.id, "completed")} disabled={updatingApt === apt.id} aria-label={`Mark appointment completed for ${apt.userName || "client"} on ${apt.visitDate} at ${apt.timeSlot}`} className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg border border-green-800 px-3 py-2 text-xs font-semibold text-green-400 hover:bg-green-900/30 active:scale-95 disabled:opacity-50"><Check className="w-4 h-4" aria-hidden="true" /> Completed</button>
                            <button type="button" onClick={() => updateAppointment(apt.id, "cancelled")} disabled={updatingApt === apt.id} aria-label={`Cancel appointment for ${apt.userName || "client"} on ${apt.visitDate} at ${apt.timeSlot}`} className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg border border-red-800 px-3 py-2 text-xs font-semibold text-red-400 hover:bg-red-900/30 active:scale-95 disabled:opacity-50"><X className="w-4 h-4" aria-hidden="true" /> Cancel</button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Desktop Table View */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[880px]">
                  <caption className="sr-only">Appointment requests with client, service, stylist, date, status, and actions</caption>
                  <thead>
                    <tr className="border-b border-[#2e2b26]">
                      {["Client", "Service & request note", "Stylist", "Date & Slot", "Amount", "Status", "Actions"].map((h) => (
                        <th key={h} scope="col" className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#78716c]">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map((apt) => (
                      <tr key={apt.id} className="border-b border-[#2e2b26]/50 hover:bg-[#1a1816]/50 transition-colors">
                        <td className="py-4 px-4 text-sm font-medium"><button type="button" onClick={() => openClientActivity(apt.userId)} className="text-left text-[#e0d8cd] underline-offset-2 hover:text-[#ff5263] hover:underline">{apt.userName || "Client"}</button></td>
                        <td className="py-4 px-4 text-sm"><p className="text-[#e0d8cd]">{apt.serviceName}</p>{apt.notes && <p className="mt-1 max-w-xs whitespace-normal text-xs leading-relaxed text-[#a99c8e]">Note: {apt.notes}</p>}</td>
                        <td className="py-4 px-4 text-[#e0d8cd] text-sm">{apt.stylistName}</td>
                        <td className="py-4 px-4 text-[#78716c] text-xs">
                          {apt.visitDate}<br />{apt.timeSlot}
                        </td>
                        <td className="py-4 px-4 text-[#ff5263] text-sm font-semibold">{formatCurrency(apt.amountPaid)}</td>
                        <td className="py-4 px-4">
                          <span
                            className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                              apt.status === "pending"
                                ? "bg-amber-950/50 text-amber-300 border border-amber-800/50"
                                : apt.status === "upcoming"
                                ? "bg-[#d7192d]/20 text-[#ff5263]"
                                : apt.status === "completed"
                                ? "bg-green-950/60 text-green-400 border border-green-800/40"
                                : apt.status === "cancelled" || apt.status === "declined"
                                ? "bg-red-950/60 text-red-400 border border-red-800/40"
                                : "bg-[#78716c]/20 text-[#78716c]"
                            }`}
                          >
                            {apt.status === "upcoming" ? "Confirmed" : apt.status === "pending" ? "Awaiting confirmation" : apt.status === "declined" ? "Declined" : apt.status === "no-show" ? "No-show" : apt.status}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          {apt.status === "pending" && (
                            <div className="flex flex-wrap gap-2">
                              <button type="button" onClick={() => updateAppointment(apt.id, "upcoming")} disabled={updatingApt === apt.id} aria-label={`Confirm appointment for ${apt.userName || "client"} on ${apt.visitDate} at ${apt.timeSlot}`} className="flex min-h-11 items-center gap-1 rounded-lg bg-[#d7192d] px-3 py-2 text-xs font-semibold text-[#141312] hover:bg-[#a30e21] disabled:opacity-50"><Check className="h-3.5 w-3.5" aria-hidden="true" /> Confirm</button>
                              <button type="button" onClick={() => updateAppointment(apt.id, "declined")} disabled={updatingApt === apt.id} aria-label={`Decline appointment for ${apt.userName || "client"} on ${apt.visitDate} at ${apt.timeSlot}`} className="flex min-h-11 items-center gap-1 rounded-lg border border-red-800 px-3 py-2 text-xs text-red-300 hover:bg-red-950/40 disabled:opacity-50"><X className="h-3.5 w-3.5" aria-hidden="true" /> Decline</button>
                            </div>
                          )}
                          {apt.status === "upcoming" && (
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => updateAppointment(apt.id, "completed")}
                                disabled={updatingApt === apt.id}
                                aria-label={`Mark appointment completed for ${apt.userName || "client"} on ${apt.visitDate} at ${apt.timeSlot}`}
                                className="flex min-h-11 items-center gap-1 rounded-lg border border-green-800 px-3 py-1 text-xs font-medium text-green-400 transition-all hover:bg-green-900/30 disabled:opacity-50"
                              >
                                <Check className="w-3 h-3" aria-hidden="true" /> Mark Completed
                              </button>
                              <button
                                type="button"
                                onClick={() => updateAppointment(apt.id, "cancelled")}
                                disabled={updatingApt === apt.id}
                                aria-label={`Cancel appointment for ${apt.userName || "client"} on ${apt.visitDate} at ${apt.timeSlot}`}
                                className="flex min-h-11 items-center gap-1 rounded-lg border border-red-800 px-3 py-1 text-xs text-red-400 transition-all hover:bg-red-900/30 disabled:opacity-50"
                              >
                                <X className="w-3 h-3" aria-hidden="true" /> Cancel
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
          </div>

          <div id="panel-clients" role="tabpanel" aria-labelledby="tab-clients" tabIndex={0} hidden={tab !== "clients"} className="outline-none">
          {/* TAB 3: CLIENTS */}
          {tab === "clients" && stats?.clients && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card rounded-lg p-6">
              <h2 className="text-xl font-bold text-white mb-4">Client Database</h2>
              {/* Mobile Card View */}
              <div className="md:hidden space-y-3">
                {stats.clients.map((c) => (
                  <div key={`client-card-${c.id}`} className="space-y-2 rounded-lg border border-[#2e2b26] bg-[#141312] p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-white">{c.fullName}</p>
                        <p className="text-xs text-[#a99c8e]">{c.email}</p>
                        <p className="text-xs text-[#78716c]">{c.phone}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#ff5263]"><Star className="h-3.5 w-3.5" aria-hidden="true" />{c.loyaltyPoints} pts</span>
                        {c.styleStreak > 0 && <p className="inline-flex items-center gap-1 text-xs text-[#ff5263]"><Flame className="h-3.5 w-3.5" aria-hidden="true" />{c.styleStreak} streak</p>}
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 border-t border-[#2e2b26]/50 pt-2 text-xs text-[#a99c8e]">
                      <span className="min-w-0 break-words">{c.visitCount} visits · Last: {c.lastVisitDate || "Never"}</span>
                      <button type="button" onClick={() => openClientActivity(c.id)} aria-label={`View activity for ${c.fullName}`} className="inline-flex min-h-11 shrink-0 items-center text-xs font-medium text-[#ff5263] hover:underline">Activity →</button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table View */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[900px]">
                  <caption className="sr-only">Client database with visits, streaks, loyalty points, and activity links</caption>
                  <thead>
                    <tr className="border-b border-[#2e2b26]">
                      {["Client Details", "Phone", "Completed Visits", "Style Streak", "Loyalty Points", "Last Visit", "Activity"].map((h) => (
                        <th key={h} scope="col" className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#78716c]">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {stats.clients.map((c) => (
                      <tr key={c.id} className="border-b border-[#2e2b26]/50 hover:bg-[#1a1816]/50 transition-colors">
                        <td className="py-4 px-4">
                          <p className="text-[#e0d8cd] text-sm font-medium">{c.fullName}</p>
                          <p className="text-[#78716c] text-xs">{c.email}</p>
                        </td>
                        <td className="py-4 px-4 text-[#78716c] text-sm">{c.phone}</td>
                        <td className="py-4 px-4 text-[#e0d8cd] text-sm font-medium">{c.visitCount}</td>
                        <td className="px-4 py-4">
                          <span className="inline-flex items-center gap-1 text-sm font-bold text-[#ff5263]"><Flame className="h-4 w-4" aria-hidden="true" />{c.styleStreak}</span>
                        </td>
                        <td className="px-4 py-4 text-sm font-semibold text-[#ff5263]"><span className="inline-flex items-center gap-1"><Star className="h-4 w-4" aria-hidden="true" />{c.loyaltyPoints}</span></td>
                        <td className="py-4 px-4 text-[#78716c] text-xs">
                          {c.lastVisitDate ? new Date(c.lastVisitDate).toLocaleDateString() : "Never"}
                        </td>
                        <td className="px-4 py-4"><button type="button" onClick={() => setSelectedClient(c)} aria-label={`View activity for ${c.fullName} (${c.activity.length} records)`} className="min-h-11 rounded-md border border-[#9e1e30] px-3 py-2 text-xs font-medium text-[#ff5263] hover:border-[#d7192d] hover:bg-[#d7192d]/10">View activity ({c.activity.length})</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {stats.clients.length === 0 && <p className="py-10 text-center text-sm text-[#a99c8e]">No client accounts yet.</p>}
              </div>
            </motion.div>
          )}
          </div>

          <div id="panel-gallery" role="tabpanel" aria-labelledby="tab-gallery" tabIndex={0} hidden={tab !== "gallery"} className="outline-none">
          {/* TAB 4: GALLERY STUDIO (OWNER & ADMIN CONTROL) */}
          {tab === "gallery" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {/* Owner Feature Notice */}
              <div className="mb-6 flex flex-col items-start justify-between gap-4 rounded-lg border border-[#d7192d]/30 bg-[#181614] p-5 md:flex-row md:items-center">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#d7192d]/20 flex items-center justify-center flex-shrink-0 text-[#ff5263]">
                    <Crown className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-white font-bold text-sm flex items-center gap-2">
                      Homepage Lookbook Curation Control
                      <span className="text-[10px] bg-[#d7192d] text-[#141312] px-2 py-0.5 rounded-full font-bold">{isOwner ? "Owner Feature" : "Staff Tool"}</span>
                    </h4>
                    <p className="text-[#9e9488] text-xs mt-0.5">
                      You decide which photos appear in the Home Page Lookbook strip. Toggle the &quot;Featured on Home&quot; switch on any photo. The system will automatically format and balance the editorial grid on the public home page!
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-[#d7192d]/30 bg-[#d7192d]/10 px-3 py-1.5 text-xs font-semibold text-[#ff5263]">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> {homePhotosCount} Photos on Homepage
                  </span>
                </div>
              </div>

              {/* Upload Photo Card */}
              <div className="glass-card rounded-lg p-6 mb-8">
                <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                  <Upload className="w-4 h-4 text-[#ff5263]" /> Upload New Lookbook Photo
                </h3>
                <div className="grid sm:grid-cols-3 gap-4 mb-4">
                  <div className="sm:col-span-2">
                    <label htmlFor="photo-image-url" className="block text-[#b0a090] text-xs mb-2">Image URL (Unsplash or direct image link)</label>
                    <input
                      id="photo-image-url"
                      type="url"
                      value={photoForm.imageUrl}
                      onChange={(e) => setPhotoForm({ ...photoForm, imageUrl: e.target.value })}
                      aria-describedby="photo-image-url-help"
                      placeholder="https://images.unsplash.com/photo-..."
                      className="w-full rounded-lg border border-[#2e2b26] bg-[#141312] px-4 py-3 text-sm text-[#e0d8cd] placeholder-[#4a4540] focus:border-[#d7192d] focus:outline-none"
                    />
                    <p id="photo-image-url-help" className="mt-1 text-[11px] text-[#78716c]">Paste a direct link to the image you want to publish.</p>
                  </div>
                  <div>
                    <label htmlFor="photo-category" className="block text-[#b0a090] text-xs mb-2">Category</label>
                    <select
                      id="photo-category"
                      value={photoForm.category}
                      onChange={(e) => setPhotoForm({ ...photoForm, category: e.target.value as GalleryCategory })}
                      className="w-full bg-[#141312] border border-[#2e2b26] rounded-xl py-3 px-4 text-[#e0d8cd] focus:outline-none focus:border-[#d7192d] text-sm"
                    >
                      {["Haircut", "Color", "Before-After", "Salon Event"].map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-4 mb-4">
                  <div className="sm:col-span-2">
                    <label htmlFor="photo-caption" className="block text-[#b0a090] text-xs mb-2">Caption / Description</label>
                    <input
                      id="photo-caption"
                      type="text"
                      value={photoForm.caption}
                      onChange={(e) => setPhotoForm({ ...photoForm, caption: e.target.value })}
                      placeholder="Describe the cut, technique, or client transformation..."
                      className="w-full bg-[#141312] border border-[#2e2b26] rounded-xl py-3 px-4 text-[#e0d8cd] placeholder-[#4a4540] focus:outline-none focus:border-[#d7192d] text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="photo-aspect-ratio" className="block text-[#b0a090] text-xs mb-2">Grid Format / Aspect Ratio</label>
                    <select
                      id="photo-aspect-ratio"
                      value={photoForm.aspectRatio}
                      onChange={(e) => setPhotoForm({ ...photoForm, aspectRatio: e.target.value as "portrait" | "square" | "landscape" | "wide" })}
                      className="w-full bg-[#141312] border border-[#2e2b26] rounded-xl py-3 px-4 text-[#e0d8cd] focus:outline-none focus:border-[#d7192d] text-sm"
                    >
                      <option value="portrait">Portrait (4:5)</option>
                      <option value="square">Square (1:1)</option>
                      <option value="landscape">Landscape (3:2)</option>
                      <option value="wide">Wide (16:9)</option>
                    </select>
                  </div>
                </div>

                {/* Show on Home Checkbox */}
                <div className="mb-4 flex items-center gap-3 bg-[#141312] border border-[#2e2b26] rounded-xl p-3">
                  <input
                    type="checkbox"
                    id="showOnHome"
                    checked={photoForm.showOnHome}
                    onChange={(e) => setPhotoForm({ ...photoForm, showOnHome: e.target.checked })}
                    className="w-4 h-4 accent-[#d7192d] cursor-pointer"
                  />
                  <label htmlFor="showOnHome" className="text-sm text-[#e0d8cd] cursor-pointer flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#ff5263]" />
                    <span className="font-semibold">Display immediately in Home Page Lookbook section</span>
                    <span className="text-xs text-[#78716c]">(Owner curation control)</span>
                  </label>
                </div>

                {photoForm.imageUrl && (
                  <div className="mb-4">
                    <p className="text-[#78716c] text-xs mb-2">Live Preview:</p>
                    <Image src={photoForm.imageUrl} alt="Selected gallery photo preview" width={320} height={144} unoptimized className="h-36 rounded-xl object-cover border border-[#2e2b26]" />
                  </div>
                )}
                <button
                  type="button"
                  onClick={uploadPhoto}
                  disabled={uploading || !photoForm.imageUrl || !photoForm.caption}
                  aria-busy={uploading}
                  className="flex min-h-11 items-center gap-2 rounded-lg bg-[#d7192d] px-6 py-2.5 text-sm font-bold text-[#141312] transition-colors hover:bg-[#a30e21] disabled:opacity-50"
                >
                  {uploading ? (
                    <><LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> Publishing…</>
                  ) : (
                    <><Upload className="w-4 h-4" aria-hidden="true" /> {uploadSuccess ? "Published Successfully!" : "Publish to Salon Studio"}</>
                  )}
                </button>
                <span role="status" className="sr-only">{uploadSuccess ? "Photo published to the salon gallery." : ""}</span>
              </div>

              {/* Gallery Filter & Grid */}
              <div className="flex items-center justify-between gap-4 mb-4">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setGalleryFilter("all")}
                    className={`min-h-11 px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      galleryFilter === "all" ? "bg-[#d7192d] text-[#141312]" : "border border-[#2e2b26] text-[#b7aa9c] hover:text-white"
                    }`}
                  >
                    All Photos ({gallery.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setGalleryFilter("home")}
                    className={`flex min-h-11 items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      galleryFilter === "home" ? "bg-[#d7192d] text-[#141312]" : "border border-[#2e2b26] text-[#b7aa9c] hover:text-white"
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" /> Homepage Lookbook ({homePhotosCount})
                  </button>
                </div>
                <p className="text-[#78716c] text-xs hidden sm:block">Click &quot;Home&quot; toggle on any card to add/remove from Homepage</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredGallery.map((p) => (
                  <div key={p.id} className="group relative flex flex-col overflow-hidden rounded-lg border border-[#2e2b26] bg-[#141312]">
                    <div className="relative h-48 overflow-hidden bg-black">
                      <Image src={p.imageUrl} alt={p.caption} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover group-hover:scale-105 transition-transform duration-300" />
                      {p.showOnHome && (
                        <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-[#d7192d] px-2 py-0.5 text-[10px] font-bold text-[#141312]">
                          <Sparkles className="w-3 h-3" aria-hidden="true" /> Home Page
                        </span>
                      )}
                      <span className="absolute top-2 right-2 bg-[#0d0c0b]/80 text-[#e0d8cd] text-[10px] px-2 py-0.5 rounded-full border border-[#2e2b26]">
                        {p.category}
                      </span>
                    </div>
                    <div className="p-3 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-white text-xs font-medium line-clamp-2">{p.caption}</p>
                        <p className="text-[#78716c] text-[10px] mt-1">Ratio: {p.aspectRatio || "portrait"}</p>
                      </div>
                      <div className="mt-3 pt-2 border-t border-[#2e2b26] flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => toggleShowOnHome(p)}
                          disabled={togglingHomeId === p.id}
                          aria-busy={togglingHomeId === p.id}
                          aria-label={`${p.showOnHome ? "Remove" : "Add"} photo "${p.caption}" ${p.showOnHome ? "from" : "to"} the home page`}
                          className={`flex min-h-11 items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                            p.showOnHome
                              ? "border border-[#d7192d]/40 bg-[#d7192d]/20 text-[#ff5263] hover:bg-[#d7192d]/30"
                              : "border border-[#2e2b26] text-[#b7aa9c] hover:border-[#d7192d] hover:text-[#ff5263]"
                          }`}
                        >
                          <Eye className="w-3 h-3" aria-hidden="true" />
                          {togglingHomeId === p.id ? "Updating..." : p.showOnHome ? "On Home Page" : "Add to Home"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTargetId(p.id)}
                          aria-label={`Delete photo: ${p.caption}`}
                          className="flex h-11 w-11 items-center justify-center rounded-lg text-[#b7aa9c] transition-colors hover:bg-red-500/10 hover:text-red-400"
                          title="Delete photo"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
          </div>

          <div id="panel-reminders" role="tabpanel" aria-labelledby="tab-reminders" tabIndex={0} hidden={tab !== "reminders"} className="outline-none">
          {/* TAB 5: REMINDER ENGINE */}
          {tab === "reminders" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="glass-card rounded-lg p-6 mb-6">
                <h3 className="text-white font-bold mb-2 flex items-center gap-2">
                  <Bell className="w-5 h-5 text-[#ff5263]" aria-hidden="true" /> 35–40 Day Automated Return Reminder
                </h3>
                <p className="text-[#78716c] text-sm mb-5 leading-relaxed max-w-3xl">
                  This background job evaluates all completed haircut visits. When a client&apos;s last visit is between 35 and 40 days ago, it automatically triggers a personalized reminder message via their preferred channel (WhatsApp/SMS/Email/In-App). If the user has already booked an upcoming appointment before day 40, the reminder is automatically skipped to avoid spam.
                </p>
                <button
                  type="button"
                  onClick={runReminders}
                  disabled={runningReminders}
                  aria-busy={runningReminders}
                  className="flex min-h-11 items-center gap-3 rounded-lg bg-[#ff5263] px-7 py-3 text-sm font-bold text-white transition-colors hover:bg-[#d47a5e] disabled:opacity-70"
                >
                  {runningReminders ? (
                    <><LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" /> Scanning client records…</>
                  ) : (
                    <><Play className="w-5 h-5" aria-hidden="true" /> Execute Reminder Scan Now</>
                  )}
                </button>
                <p role="status" aria-live="polite" className="sr-only">{runningReminders ? "Reminder scan in progress." : ""}</p>
              </div>

              {reminderResult && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                      { label: "Total Clients Scanned", value: reminderResult.totalUsersChecked, color: "#e0d8cd" },
                      { label: "Reminders Dispatched", value: reminderResult.remindersSent, color: "#ff5263" },
                      { label: "Skipped (Already Booked)", value: reminderResult.remindersSkippedAlreadyBooked, color: "#d7192d" },
                      { label: "Skipped (Already Sent)", value: reminderResult.remindersSkippedAlreadySent, color: "#78716c" },
                    ].map((s) => (
                      <div key={s.label} className="glass-card rounded-lg p-4">
                        <p className="text-[#78716c] text-xs">{s.label}</p>
                        <p className="text-2xl font-bold mt-1 font-display" style={{ color: s.color }}>
                          {s.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="glass-card rounded-lg p-6">
                    <h4 className="text-white font-semibold mb-4">Execution Audit Log</h4>
                    <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                      {reminderResult.details.map((d, i) => (
                        <div
                          key={i}
                          className={`flex items-start justify-between p-3.5 rounded-xl border ${
                            d.action === "sent"
                              ? "bg-[#ff5263]/10 border-[#ff5263]/30"
                              : d.action === "skipped_already_booked"
                              ? "bg-[#d7192d]/10 border-[#d7192d]/30"
                              : "bg-[#141312] border-[#2e2b26]"
                          }`}
                        >
                          <div>
                            <p className="flex items-center gap-2 text-sm font-semibold text-white">
                              {d.action === "sent" ? <Send className="h-4 w-4 text-[#ff5263]" aria-hidden="true" /> : d.action === "skipped_already_booked" ? <Calendar className="h-4 w-4 text-[#ff5263]" aria-hidden="true" /> : <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#78716c]" />}
                              {d.userName}
                            </p>
                            <p className="text-[#78716c] text-xs mt-1">
                              {d.daysSinceLastVisit} days since last haircut · {d.reason}
                            </p>
                          </div>
                          <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded-md ${
                            d.action === "sent" ? "bg-[#ff5263] text-white" : "bg-[#2e2b26] text-[#78716c]"
                          }`}>
                            {d.action}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {stats?.usersNeedingReminder && stats.usersNeedingReminder.length > 0 && (
                <div className="glass-card rounded-lg p-6 mt-6">
                  <h4 className="text-white font-semibold mb-4">Clients Currently Eligible (35–40 Day Range)</h4>
                  <div className="space-y-3">
                    {stats.usersNeedingReminder.map((u) => (
                      <div key={u.id} className="flex items-center justify-between gap-4 rounded-lg border border-[#2e2b26] bg-[#141312] p-4">
                        <div>
                          <p className="text-white font-semibold text-sm">{u.fullName}</p>
                          <p className="text-[#78716c] text-xs mt-0.5">
                            Phone: {u.phone} · {u.daysSince} days since last cut · Streak: <Flame className="inline h-3.5 w-3.5 text-[#ff5263]" aria-hidden="true" /> {u.styleStreak} · Preferred: {u.preferredChannel}
                          </p>
                        </div>
                        <span className="text-xs bg-[#ff5263]/20 text-[#ff5263] border border-[#ff5263]/30 px-3 py-1 rounded-full font-bold">
                          Due for Re-visit
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
          </div>
        </div>
      </section>
      <Modal isOpen={Boolean(selectedClient)} onClose={() => setSelectedClient(null)} title={selectedClient?.fullName || "Client activity"} description="Account, appointment, and loyalty activity" maxWidth="lg">
        {selectedClient && (
          <div>
            <div className="mb-5 flex flex-wrap gap-x-5 gap-y-2 border-b border-[#2e2b26] pb-4 text-xs text-[#c3b8aa]">
              <a className="inline-flex items-center gap-2 hover:text-[#ff5263]" href={`mailto:${selectedClient.email}`}><Mail className="h-3.5 w-3.5" />{selectedClient.email}</a>
              <a className="inline-flex items-center gap-2 hover:text-[#ff5263]" href={`tel:${selectedClient.phone}`}><Phone className="h-3.5 w-3.5" />{selectedClient.phone}</a>
            </div>
            <div className="mb-5 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-[#1a1816] p-3"><p className="text-lg font-semibold text-white">{selectedClient.visitCount}</p><p className="text-[10px] text-[#a99c8e]">Visits</p></div>
              <div className="rounded-lg bg-[#1a1816] p-3"><p className="text-lg font-semibold text-[#ff5263]">{selectedClient.loyaltyPoints}</p><p className="text-[10px] text-[#a99c8e]">Points</p></div>
              <div className="rounded-lg bg-[#1a1816] p-3"><p className="text-lg font-semibold text-white">{selectedClient.styleStreak}</p><p className="text-[10px] text-[#a99c8e]">Streak</p></div>
            </div>
            <div className="max-h-[45vh] space-y-3 overflow-y-auto pr-1">
              {selectedClient.activity.map((activity) => (
                <div key={activity.id} className="flex gap-3 rounded-lg border border-[#2e2b26] bg-[#1a1816]/70 p-3">
                  <span className="mt-0.5 text-[#ff5263]">{activity.type === "appointment" ? <Calendar className="h-4 w-4" /> : activity.type === "loyalty" || activity.type === "profile" ? <Sparkles className="h-4 w-4" /> : <Users className="h-4 w-4" />}</span>
                  <div className="min-w-0 flex-1"><p className="text-sm font-medium text-[#f3efe6]">{activity.title}</p><p className="mt-1 text-xs leading-relaxed text-[#b7aa9c]">{activity.details}</p><p className="mt-1.5 inline-flex items-center gap-1 text-[10px] text-[#8f8579]"><Clock3 className="h-3 w-3" />{new Date(activity.occurredAt).toLocaleString()}</p></div>
                </div>
              ))}
              {selectedClient.activity.length === 0 && <p className="py-8 text-center text-sm text-[#a99c8e]">No recorded activity yet.</p>}
            </div>
          </div>
        )}
      </Modal>
      <Modal
        isOpen={Boolean(deleteTargetId)}
        onClose={() => setDeleteTargetId(null)}
        title="Delete this photo?"
        description="This removes the photo from the salon gallery. This action cannot be undone."
        maxWidth="sm"
      >
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={() => setDeleteTargetId(null)} className="min-h-11 rounded-lg border border-[#51483e] px-4 py-2 text-sm text-[#d0c5b9] hover:border-[#d7192d]">Keep photo</button>
          <button type="button" onClick={() => { if (deleteTargetId) void deletePhoto(deleteTargetId); }} className="min-h-11 rounded-lg bg-red-900/70 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800">Delete photo</button>
        </div>
      </Modal>
    </main>
  );
}

export default function AdminPage() {
  return (
    <>
      <Navbar />
      <AdminContent />
    </>
  );
}
