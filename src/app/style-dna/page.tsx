"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Sparkles,
  RefreshCw,
  Edit,
  Save,
  TrendingUp,
  X,
  Zap,
  Clock,
  Layers,
  Crown,
  Scissors,
  Leaf,
  Shield,
  LoaderCircle,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import MobileBookBar from "@/components/layout/MobileBookBar";
import { FadeIn } from "@/components/motion/FadeIn";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { Modal } from "@/components/ui/Modal";
import type { StyleDNA } from "@/lib/types";
import PageLoading from "@/components/ui/PageLoading";
import { styleDnaService } from "@/services/styleDnaService";

export default function StyleDNAPage() {
  const { user, loading } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const [styleDNA, setStyleDNA] = useState<StyleDNA | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isComputing, setIsComputing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingData, setLoadingData] = useState(true);
  const [resetOpen, setResetOpen] = useState(false);

  const [formData, setFormData] = useState({
    minimalist: 50,
    lowMaintenance: 50,
    textured: 50,
    classic: 50,
    experimental: 50,
    shortStyles: 50,
    naturalFinish: 50,
  });

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth");
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;

    fetch("/api/style-dna", { credentials: "include" })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load Style DNA");
        return res.json();
      })
      .then((data) => {
        if (data.styleDNA) {
          setStyleDNA(data.styleDNA);
          setFormData({
            minimalist: data.styleDNA.minimalist,
            lowMaintenance: data.styleDNA.lowMaintenance,
            textured: data.styleDNA.textured,
            classic: data.styleDNA.classic,
            experimental: data.styleDNA.experimental,
            shortStyles: data.styleDNA.shortStyles,
            naturalFinish: data.styleDNA.naturalFinish,
          });
        }
      })
      .catch(() => setError("We couldn't load your Style DNA. Please try again."))
      .finally(() => setLoadingData(false));
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);
    setError(null);

    try {
      // A computed profile has not been persisted yet, so it must be created
      // with POST. PATCH only works for profiles saved in the database.
      const method = styleDNA && styleDNA.id !== "computed" ? "PATCH" : "POST";

      const response = await fetch("/api/style-dna", {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to save Style DNA");
      }

      setStyleDNA(data.styleDNA);
      setIsEditing(false);
      toast.success("Your Style DNA has been saved.", "Saved");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setIsSaving(false);
    }
  };

  const handleRecompute = async () => {
    if (!user) return;
    setIsComputing(true);
    setError(null);

    try {
      const data = await styleDnaService.recomputeFromPassport();

      setStyleDNA(data.styleDNA);
      setFormData({
        minimalist: data.styleDNA.minimalist,
        lowMaintenance: data.styleDNA.lowMaintenance,
        textured: data.styleDNA.textured,
        classic: data.styleDNA.classic,
        experimental: data.styleDNA.experimental,
        shortStyles: data.styleDNA.shortStyles,
        naturalFinish: data.styleDNA.naturalFinish,
      });
      toast.success("Your Style DNA has been updated from your Hair Passport.", "Recomputed");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to recompute");
    } finally {
      setIsComputing(false);
    }
  };

  const handleReset = async () => {
    if (!user) return;
    setIsComputing(true);
    setError(null);

    try {
      const response = await fetch("/api/style-dna", {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok && response.status !== 404) {
        throw new Error("Failed to reset your Style DNA");
      }

      setStyleDNA(null);
      setResetOpen(false);
      setFormData({
        minimalist: 50,
        lowMaintenance: 50,
        textured: 50,
        classic: 50,
        experimental: 50,
        shortStyles: 50,
        naturalFinish: 50,
      });
      toast.success("Your Style DNA profile was reset.", "Reset complete");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reset");
    } finally {
      setIsComputing(false);
    }
  };

  if (loading) return <PageLoading label="Loading your style profile" />;
  if (!user) return <PageLoading label="Taking you to sign in" />;
  if (loadingData) return <PageLoading label="Loading your style profile" />;

  const traits = [
    { key: "minimalist" as const, label: "Minimalist", icon: Sparkles, description: "Prefers clean, simple styles" },
    { key: "lowMaintenance" as const, label: "Low Maintenance", icon: Clock, description: "Values easy, quick styling" },
    { key: "textured" as const, label: "Textured", icon: Layers, description: "Enjoys natural, layered looks" },
    { key: "classic" as const, label: "Classic", icon: Crown, description: "Prefers timeless, traditional cuts" },
    { key: "experimental" as const, label: "Experimental", icon: Zap, description: "Open to bold, new styles" },
    { key: "shortStyles" as const, label: "Short Styles", icon: Scissors, description: "Prefers shorter hair lengths" },
    { key: "naturalFinish" as const, label: "Natural Finish", icon: Leaf, description: "Likes matte, natural looks" },
  ];

  return (
    <>
      <Navbar />
      <MobileBookBar />
      <main className="min-h-screen pb-24 lg:pb-0">
        <section className="px-4 pb-16 pt-32">
          <div className="mx-auto max-w-4xl">
            {/* Header */}
            <FadeIn className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-5 h-5 text-[#ff5263]" aria-hidden="true" />
                  <span className="text-[#ff5263] text-xs font-semibold tracking-[0.25em] uppercase">
                    Your Style Profile
                  </span>
                </div>
                <h1 className="text-4xl font-bold text-white font-display">
                  Style DNA
                </h1>
                <p className="text-[#78716c] text-sm mt-2">
                  Your unique style preferences learned from your Hair Passport
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  href="/passport"
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#2e2b26] px-4 py-2 text-sm font-medium text-[#e0d8cd] transition-colors hover:border-[#d7192d]"
                >
                  <Shield className="h-4 w-4 text-[#ff5263]" aria-hidden="true" /> Hair Passport
                </Link>
                {styleDNA && !isEditing && (
                  <>
                    <button
                      type="button"
                      onClick={() => void handleRecompute()}
                      disabled={isComputing}
                      aria-busy={isComputing}
                      className="flex min-h-11 items-center gap-2 rounded-lg border border-[#2e2b26] px-4 py-2 font-medium text-[#e0d8cd] transition-colors hover:border-[#d7192d] disabled:opacity-50"
                    >
                      {isComputing ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <RefreshCw className="h-4 w-4" aria-hidden="true" />}
                      {isComputing ? "Recomputing…" : "Recompute"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditing(true)}
                      className="flex min-h-11 items-center gap-2 rounded-lg bg-[#d7192d] px-4 py-2 text-sm font-semibold text-[#141312] transition-colors hover:bg-[#a30e21]"
                    >
                      <Edit className="h-4 w-4" aria-hidden="true" /> Edit
                    </button>
                  </>
                )}
              </div>
            </FadeIn>

            {error && (
              <div role="alert" className="mb-6 rounded-lg border border-red-800/50 bg-red-900/20 px-4 py-3 text-red-200">
                {error}
              </div>
            )}

            {isEditing ? (
              <FadeIn>
                <div className="glass-card rounded-lg p-6 lg:p-8">
                  <h2 className="mb-6 text-xl font-bold text-white">Customize Your Style DNA</h2>

                  <div className="space-y-6">
                    {traits.map((trait) => (
                      <div key={trait.key}>
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <trait.icon className="h-5 w-5 text-[#ff5263]" aria-hidden="true" />
                            <span className="font-semibold text-white">{trait.label}</span>
                          </div>
                          <span className="font-bold text-[#ff5263]">{formData[trait.key]}%</span>
                        </div>
                        <label htmlFor={`dna-${trait.key}`} className="sr-only">{trait.label} preference</label>
                        <input
                          id={`dna-${trait.key}`}
                          type="range"
                          min="0"
                          max="100"
                          value={formData[trait.key]}
                          onChange={(e) => setFormData({ ...formData, [trait.key]: Number(e.target.value) })}
                          aria-valuetext={`${formData[trait.key]} percent`}
                          aria-describedby={`dna-${trait.key}-help`}
                          className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#2e2b26] accent-[#d7192d]"
                        />
                        <p id={`dna-${trait.key}-help`} className="mt-1 text-xs text-[#78716c]">{trait.description}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => void handleSave()}
                      disabled={isSaving}
                      aria-busy={isSaving}
                      className="flex min-h-11 items-center gap-2 rounded-lg bg-[#d7192d] px-6 py-3 font-semibold text-[#141312] transition-colors hover:bg-[#a30e21] disabled:opacity-50"
                    >
                      {isSaving ? <><LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> Saving…</> : <><Save className="h-4 w-4" aria-hidden="true" /> Save Style DNA</>}
                    </button>
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => setIsEditing(false)}
                      className="flex min-h-11 items-center gap-2 rounded-lg border border-[#2e2b26] px-6 py-3 font-medium text-[#e0d8cd] transition-colors hover:border-[#d7192d] disabled:opacity-50"
                    >
                      <X className="h-4 w-4" aria-hidden="true" /> Cancel
                    </button>
                  </div>
                </div>
              </FadeIn>
            ) : styleDNA ? (
              <FadeIn>
                <div className="glass-card rounded-lg border border-[#d7192d]/30 p-6 lg:p-8">
                  <div className="mb-6 border-b border-[#2e2b26] pb-6">
                    <p className="text-[#78716c] text-sm">Last computed</p>
                    <p className="text-white font-semibold">
                      {new Date(styleDNA.computedAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    {traits.map((trait) => {
                      const score = styleDNA[trait.key];
                      const isHigh = score >= 70;
                      const isLow = score <= 30;

                      return (
                        <motion.div
                          key={trait.key}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: traits.indexOf(trait) * 0.05 }}
                          className={`relative rounded-lg border p-5 ${
                            isHigh
                              ? "bg-[#d7192d]/10 border-[#d7192d]/30"
                              : isLow
                              ? "bg-[#2e2b26]/30 border-[#2e2b26]"
                              : "bg-[#141312] border-[#2e2b26]"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <trait.icon className="h-5 w-5 text-[#ff5263]" aria-hidden="true" />
                              <span className="font-semibold text-white">{trait.label}</span>
                            </div>
                            <span
                              className={`text-2xl font-bold ${
                                isHigh ? "text-[#ff5263]" : isLow ? "text-[#78716c]" : "text-white"
                              } font-display`}
                            >
                              {score}%
                            </span>
                          </div>
                          <div className="h-2 bg-[#2e2b26] rounded-full overflow-hidden mb-2">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${score}%` }}
                              transition={{ duration: 1, delay: 0.3 }}
                              className={`h-full rounded-full ${
                                isHigh
                                  ? "bg-[#d7192d]"
                                  : isLow
                                  ? "bg-[#2e2b26]"
                                  : "bg-[#51483e]"
                              }`}
                            />
                          </div>
                          <p className="text-[#78716c] text-xs">{trait.description}</p>
                          {isHigh && (
                            <div className="absolute top-2 right-2">
                              <Zap className="h-4 w-4 text-[#ff5263]" aria-hidden="true" />
                            </div>
                          )}
                        </motion.div>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setIsEditing(true)}
                      className="flex min-h-11 items-center gap-2 rounded-lg bg-[#d7192d] px-5 py-2.5 text-sm font-semibold text-[#141312] transition-colors hover:bg-[#a30e21]"
                    >
                      <Edit className="h-4 w-4" aria-hidden="true" /> Adjust Preferences
                    </button>
                    <button
                      type="button"
                      onClick={() => setResetOpen(true)}
                      disabled={isComputing}
                      className="flex min-h-11 items-center gap-2 rounded-lg border border-[#2e2b26] px-5 py-2.5 font-medium text-[#e0d8cd] transition-colors hover:border-red-400 hover:text-red-300 disabled:opacity-50"
                    >
                      <RefreshCw className="h-4 w-4" aria-hidden="true" /> Reset Profile
                    </button>
                  </div>
                </div>
              </FadeIn>
            ) : (
              <FadeIn>
                <div className="glass-card rounded-lg p-8 text-center">
                  <Sparkles className="mx-auto mb-4 h-16 w-16 text-[#ff5263]" aria-hidden="true" />
                  <h2 className="text-2xl font-bold text-white mb-3">Discover Your Style DNA</h2>
                  <p className="text-[#78716c] mb-6 max-w-md mx-auto">
                    Your Style DNA is computed from your Hair Passport, preferences, and choices. It helps us recommend styles that truly fit you.
                  </p>
                  <button
                    type="button"
                    onClick={() => void handleRecompute()}
                    disabled={isComputing}
                    aria-busy={isComputing}
                    className="mx-auto flex min-h-11 items-center gap-2 rounded-lg bg-[#d7192d] px-6 py-3 font-semibold text-[#141312] transition-colors hover:bg-[#a30e21] disabled:opacity-50"
                  >
                    {isComputing ? <><LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> Computing…</> : <><Zap className="h-4 w-4" aria-hidden="true" /> Compute My Style DNA</>}
                  </button>
                </div>
              </FadeIn>
            )}
          </div>
        </section>
      </main>
      <Footer />
      <Modal
        isOpen={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset your Style DNA?"
        description="This removes your saved preferences. You can recompute them later from your Hair Passport."
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => setResetOpen(false)}
            className="min-h-11 rounded-xl border border-[#2e2b26] px-5 py-2.5 text-sm font-medium text-[#e0d8cd] hover:border-[#d7192d]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void handleReset()}
            disabled={isComputing}
            aria-busy={isComputing}
            className="min-h-11 rounded-lg bg-red-500/15 px-5 py-2.5 text-sm font-semibold text-red-300 hover:bg-red-500/25 disabled:opacity-50"
          >
            {isComputing ? "Resetting..." : "Reset profile"}
          </button>
        </div>
      </Modal>
    </>
  );
}
