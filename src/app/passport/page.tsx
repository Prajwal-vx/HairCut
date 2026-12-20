"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Edit,
  Save,
  Shield,
  Clock,
  Star,
  FileText,
  Award,
  X,
  LoaderCircle,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import MobileBookBar from "@/components/layout/MobileBookBar";
import { FadeIn } from "@/components/motion/FadeIn";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import type { HairPassport, Stylist } from "@/lib/types";
import PageLoading from "@/components/ui/PageLoading";

export default function HairPassportPage() {
  const { user, loading } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const [passport, setPassport] = useState<HairPassport | null>(null);
  const [stylists, setStylists] = useState<Stylist[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingData, setLoadingData] = useState(true);

  const [formData, setFormData] = useState({
    currentStyle: "",
    sideLength: "",
    topLength: "",
    necklinePreference: "",
    finishType: "",
    hairTexture: "straight" as HairPassport["hairTexture"],
    hairDensity: "medium" as HairPassport["hairDensity"],
    hairLength: "medium" as HairPassport["hairLength"],
    hairType: "",
    maintenanceLevel: "medium" as HairPassport["maintenanceLevel"],
    beardPreference: "",
    fadeType: "",
    faceShape: "",
    stylingProducts: "",
    lastHaircutDate: "",
    lastHaircutStyle: "",
    satisfactionScore: 5,
    preferredStylistId: "",
    notes: "",
  });

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth");
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;

    // Fetch passport
    fetch("/api/passport", { credentials: "include" })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load Hair Passport");
        return res.json();
      })
      .then((data) => {
        if (data.passport) {
          setPassport(data.passport);
          setFormData({
            currentStyle: data.passport.currentStyle,
            sideLength: data.passport.sideLength,
            topLength: data.passport.topLength,
            necklinePreference: data.passport.necklinePreference,
            finishType: data.passport.finishType,
            hairTexture: data.passport.hairTexture,
            hairDensity: data.passport.hairDensity,
            hairLength: data.passport.hairLength,
            hairType: data.passport.hairType,
            maintenanceLevel: data.passport.maintenanceLevel,
            beardPreference: data.passport.beardPreference || "",
            fadeType: data.passport.fadeType || "",
            faceShape: data.passport.faceShape || "",
            stylingProducts: data.passport.stylingProducts || "",
            lastHaircutDate: data.passport.lastHaircutDate || "",
            lastHaircutStyle: data.passport.lastHaircutStyle || "",
            satisfactionScore: data.passport.satisfactionScore ?? 5,
            preferredStylistId: data.passport.preferredStylistId || "",
            notes: data.passport.notes || "",
          });
        }
      })
      .catch(() => setError("We couldn't load your Hair Passport. Please try again."))
      .finally(() => setLoadingData(false));

    // Fetch stylists
    fetch("/api/stylists")
      .then((res) => res.json())
      .then((data) => setStylists(data.stylists || []))
      .catch(() => {});
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);
    setError(null);

    try {
      const method = passport ? "PATCH" : "POST";

      const response = await fetch("/api/passport", {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to save Hair Passport");
      }

      setPassport(data.passport);
      setIsEditing(false);
      toast.success("Your Hair Passport has been saved.", "Saved");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setIsSaving(false);
    }
  };

  const getDaysSinceLastCut = () => {
    if (!passport?.lastHaircutDate) return null;
    const lastCut = new Date(passport.lastHaircutDate);
    const now = new Date();
    const diff = Math.floor((now.getTime() - lastCut.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  if (loading) return <PageLoading label="Loading your hair passport" />;
  if (!user) return <PageLoading label="Taking you to sign in" />;
  if (loadingData) return <PageLoading label="Loading your hair passport" />;

  const daysSince = getDaysSinceLastCut();

  return (
    <>
      <Navbar />
      <MobileBookBar />
      <main className="min-h-screen pb-24 lg:pb-0">
        <section className="px-4 pb-16 pt-32">
          <div className="max-w-4xl mx-auto">
            {/* Header */}
            <FadeIn className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="w-5 h-5 text-[#ff5263]" />
                  <span className="text-[#ff5263] text-xs font-semibold tracking-[0.25em] uppercase">
                    Your Personal Profile
                  </span>
                </div>
                <h1 className="text-4xl font-bold text-white font-display">
                  Hair Passport
                </h1>
                <p className="text-[#78716c] text-sm mt-2">
                  Your permanent record of styles, preferences, and haircut history
                </p>
              </div>
              {passport && !isEditing && (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2 bg-[#d7192d] text-[#141312] px-4 py-2 rounded-lg font-semibold text-sm hover:bg-[#a30e21] transition-colors"
                >
                  <Edit className="w-4 h-4" /> Edit
                </button>
              )}
            </FadeIn>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                role="alert"
                className="mb-6 bg-red-900/20 border border-red-800/50 text-red-200 px-4 py-3 rounded-lg"
              >
                {error}
              </motion.div>
            )}

            <AnimatePresence mode="wait">
              {isEditing ? (
              <FadeIn>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleSave();
                  }}
                  className="glass-card rounded-lg p-6 lg:p-8"
                >
                  <h2 className="text-xl font-bold text-white mb-6">{passport ? "Edit Your Hair Passport" : "Create Your Hair Passport"}</h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Current Style */}
                    <div>
                      <label htmlFor="hp-current-style" className="block text-[#b0a090] text-sm font-medium mb-2">Current Style</label>
                      <input
                        id="hp-current-style"
                        type="text"
                        required
                        value={formData.currentStyle}
                        onChange={(e) => setFormData({ ...formData, currentStyle: e.target.value })}
                        className="w-full bg-[#141312] border border-[#2e2b26] rounded-lg px-4 py-3 text-white focus:border-[#d7192d] focus:outline-none transition-colors"
                        placeholder="e.g., Textured Low Taper"
                      />
                    </div>

                    {/* Hair Texture */}
                    <div>
                      <label htmlFor="hp-hair-texture" className="block text-[#b0a090] text-sm font-medium mb-2">Hair Texture</label>
                      <select
                        id="hp-hair-texture"
                        required
                        value={formData.hairTexture}
                        onChange={(e) => setFormData({ ...formData, hairTexture: e.target.value as HairPassport["hairTexture"] })}
                        className="w-full bg-[#141312] border border-[#2e2b26] rounded-lg px-4 py-3 text-white focus:border-[#d7192d] focus:outline-none transition-colors"
                      >
                        <option value="straight">Straight</option>
                        <option value="wavy">Wavy</option>
                        <option value="curly">Curly</option>
                        <option value="coily">Coily</option>
                      </select>
                    </div>

                    {/* Hair Density */}
                    <div>
                      <label htmlFor="hp-hair-density" className="block text-[#b0a090] text-sm font-medium mb-2">Hair Density</label>
                      <select
                        id="hp-hair-density"
                        required
                        value={formData.hairDensity}
                        onChange={(e) => setFormData({ ...formData, hairDensity: e.target.value as HairPassport["hairDensity"] })}
                        className="w-full bg-[#141312] border border-[#2e2b26] rounded-lg px-4 py-3 text-white focus:border-[#d7192d] focus:outline-none transition-colors"
                      >
                        <option value="thin">Thin</option>
                        <option value="medium">Medium</option>
                        <option value="thick">Thick</option>
                      </select>
                    </div>

                    {/* Hair Length */}
                    <div>
                      <label htmlFor="hp-hair-length" className="block text-[#b0a090] text-sm font-medium mb-2">Hair Length</label>
                      <select
                        id="hp-hair-length"
                        required
                        value={formData.hairLength}
                        onChange={(e) => setFormData({ ...formData, hairLength: e.target.value as HairPassport["hairLength"] })}
                        className="w-full bg-[#141312] border border-[#2e2b26] rounded-lg px-4 py-3 text-white focus:border-[#d7192d] focus:outline-none transition-colors"
                      >
                        <option value="very-short">Very Short</option>
                        <option value="short">Short</option>
                        <option value="medium">Medium</option>
                        <option value="long">Long</option>
                        <option value="very-long">Very Long</option>
                      </select>
                    </div>

                    {/* Side Length */}
                    <div>
                      <label htmlFor="hp-side-length" className="block text-[#b0a090] text-sm font-medium mb-2">Side Length</label>
                      <input
                        id="hp-side-length"
                        type="text"
                        required
                        value={formData.sideLength}
                        onChange={(e) => setFormData({ ...formData, sideLength: e.target.value })}
                        className="w-full bg-[#141312] border border-[#2e2b26] rounded-lg px-4 py-3 text-white focus:border-[#d7192d] focus:outline-none transition-colors"
                        placeholder="e.g., #2 fade"
                      />
                    </div>

                    {/* Top Length */}
                    <div>
                      <label htmlFor="hp-top-length" className="block text-[#b0a090] text-sm font-medium mb-2">Top Length</label>
                      <input
                        id="hp-top-length"
                        type="text"
                        required
                        value={formData.topLength}
                        onChange={(e) => setFormData({ ...formData, topLength: e.target.value })}
                        className="w-full bg-[#141312] border border-[#2e2b26] rounded-lg px-4 py-3 text-white focus:border-[#d7192d] focus:outline-none transition-colors"
                        placeholder="e.g., Medium textured"
                      />
                    </div>

                    {/* Neckline Preference */}
                    <div>
                      <label htmlFor="hp-neckline" className="block text-[#b0a090] text-sm font-medium mb-2">Neckline Preference</label>
                      <input
                        id="hp-neckline"
                        type="text"
                        required
                        value={formData.necklinePreference}
                        onChange={(e) => setFormData({ ...formData, necklinePreference: e.target.value })}
                        className="w-full bg-[#141312] border border-[#2e2b26] rounded-lg px-4 py-3 text-white focus:border-[#d7192d] focus:outline-none transition-colors"
                        placeholder="e.g., Natural line"
                      />
                    </div>

                    {/* Finish Type */}
                    <div>
                      <label htmlFor="hp-finish-type" className="block text-[#b0a090] text-sm font-medium mb-2">Finish Type</label>
                      <input
                        id="hp-finish-type"
                        type="text"
                        required
                        value={formData.finishType}
                        onChange={(e) => setFormData({ ...formData, finishType: e.target.value })}
                        className="w-full bg-[#141312] border border-[#2e2b26] rounded-lg px-4 py-3 text-white focus:border-[#d7192d] focus:outline-none transition-colors"
                        placeholder="e.g., Matte finish"
                      />
                    </div>

                    {/* Maintenance Level */}
                    <div>
                      <label htmlFor="hp-maintenance" className="block text-[#b0a090] text-sm font-medium mb-2">Maintenance Level</label>
                      <select
                        id="hp-maintenance"
                        required
                        value={formData.maintenanceLevel}
                        onChange={(e) => setFormData({ ...formData, maintenanceLevel: e.target.value as HairPassport["maintenanceLevel"] })}
                        className="w-full bg-[#141312] border border-[#2e2b26] rounded-lg px-4 py-3 text-white focus:border-[#d7192d] focus:outline-none transition-colors"
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                      </select>
                    </div>

                    {/* Hair Type */}
                    <div>
                      <label htmlFor="hp-hair-type" className="block text-[#b0a090] text-sm font-medium mb-2">Hair Type</label>
                      <input
                        id="hp-hair-type"
                        type="text"
                        required
                        value={formData.hairType}
                        onChange={(e) => setFormData({ ...formData, hairType: e.target.value })}
                        className="w-full bg-[#141312] border border-[#2e2b26] rounded-lg px-4 py-3 text-white focus:border-[#d7192d] focus:outline-none transition-colors"
                        placeholder="e.g., Fine, coarse, etc."
                      />
                    </div>

                    {/* Face Shape */}
                    <div>
                      <label htmlFor="hp-face-shape" className="block text-[#b0a090] text-sm font-medium mb-2">Face Shape (Optional)</label>
                      <input
                        id="hp-face-shape"
                        type="text"
                        value={formData.faceShape}
                        onChange={(e) => setFormData({ ...formData, faceShape: e.target.value })}
                        className="w-full bg-[#141312] border border-[#2e2b26] rounded-lg px-4 py-3 text-white focus:border-[#d7192d] focus:outline-none transition-colors"
                        placeholder="e.g., Oval, Square, Round"
                      />
                    </div>

                    {/* Fade Type */}
                    <div>
                      <label htmlFor="hp-fade-type" className="block text-[#b0a090] text-sm font-medium mb-2">Fade Type (Optional)</label>
                      <input
                        id="hp-fade-type"
                        type="text"
                        value={formData.fadeType}
                        onChange={(e) => setFormData({ ...formData, fadeType: e.target.value })}
                        className="w-full bg-[#141312] border border-[#2e2b26] rounded-lg px-4 py-3 text-white focus:border-[#d7192d] focus:outline-none transition-colors"
                        placeholder="e.g., Low taper, Skin fade"
                      />
                    </div>

                    {/* Beard Preference */}
                    <div>
                      <label htmlFor="hp-beard" className="block text-[#b0a090] text-sm font-medium mb-2">Beard Preference (Optional)</label>
                      <input
                        id="hp-beard"
                        type="text"
                        value={formData.beardPreference}
                        onChange={(e) => setFormData({ ...formData, beardPreference: e.target.value })}
                        className="w-full bg-[#141312] border border-[#2e2b26] rounded-lg px-4 py-3 text-white focus:border-[#d7192d] focus:outline-none transition-colors"
                        placeholder="e.g., Full beard, Clean shave"
                      />
                    </div>

                    {/* Styling Products */}
                    <div>
                      <label htmlFor="hp-products" className="block text-[#b0a090] text-sm font-medium mb-2">Styling Products (Optional)</label>
                      <input
                        id="hp-products"
                        type="text"
                        value={formData.stylingProducts}
                        onChange={(e) => setFormData({ ...formData, stylingProducts: e.target.value })}
                        className="w-full bg-[#141312] border border-[#2e2b26] rounded-lg px-4 py-3 text-white focus:border-[#d7192d] focus:outline-none transition-colors"
                        placeholder="e.g., Matte paste, Pomade"
                      />
                    </div>

                    {/* Preferred Stylist */}
                    <div>
                      <label htmlFor="hp-stylist" className="block text-[#b0a090] text-sm font-medium mb-2">Preferred Stylist (Optional)</label>
                      <select
                        id="hp-stylist"
                        value={formData.preferredStylistId}
                        onChange={(e) => setFormData({ ...formData, preferredStylistId: e.target.value })}
                        className="w-full bg-[#141312] border border-[#2e2b26] rounded-lg px-4 py-3 text-white focus:border-[#d7192d] focus:outline-none transition-colors"
                      >
                        <option value="">No preference</option>
                        {stylists.map((stylist) => (
                          <option key={stylist.id} value={stylist.id}>
                            {stylist.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Last Haircut Date */}
                    <div>
                      <label htmlFor="hp-last-cut-date" className="block text-[#b0a090] text-sm font-medium mb-2">Last Haircut Date (Optional)</label>
                      <input
                        id="hp-last-cut-date"
                        type="date"
                        value={formData.lastHaircutDate}
                        onChange={(e) => setFormData({ ...formData, lastHaircutDate: e.target.value })}
                        className="w-full bg-[#141312] border border-[#2e2b26] rounded-lg px-4 py-3 text-white focus:border-[#d7192d] focus:outline-none transition-colors"
                      />
                    </div>

                    {/* Last Haircut Style */}
                    <div>
                      <label htmlFor="hp-last-cut-style" className="block text-[#b0a090] text-sm font-medium mb-2">Last Haircut Style (Optional)</label>
                      <input
                        id="hp-last-cut-style"
                        type="text"
                        value={formData.lastHaircutStyle}
                        onChange={(e) => setFormData({ ...formData, lastHaircutStyle: e.target.value })}
                        className="w-full bg-[#141312] border border-[#2e2b26] rounded-lg px-4 py-3 text-white focus:border-[#d7192d] focus:outline-none transition-colors"
                        placeholder="e.g., Taper cut with texture"
                      />
                    </div>

                    {/* Satisfaction Score */}
                    <div>
                      <p id="hp-satisfaction-label" className="block text-[#b0a090] text-sm font-medium mb-2">Satisfaction Score (1-5)</p>
                      <div role="group" aria-labelledby="hp-satisfaction-label" className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((score) => (
                          <button
                            key={score}
                            type="button"
                            aria-pressed={formData.satisfactionScore === score}
                            aria-label={`${score} out of 5`}
                            onClick={() => setFormData({ ...formData, satisfactionScore: score })}
                            className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
                              formData.satisfactionScore >= score
                                ? "bg-[#d7192d] text-[#141312]"
                                : "bg-[#141312] border border-[#2e2b26] text-[#78716c]"
                            }`}
                          >
                            <Star className="w-5 h-5" fill={formData.satisfactionScore >= score ? "currentColor" : "none"} />
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Notes */}
                    <div className="md:col-span-2">
                      <label htmlFor="hp-notes" className="block text-[#b0a090] text-sm font-medium mb-2">Additional Notes (Optional)</label>
                      <textarea
                        id="hp-notes"
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        aria-describedby="hp-notes-count"
                        rows={4}
                        className="w-full bg-[#141312] border border-[#2e2b26] rounded-lg px-4 py-3 text-white focus:border-[#d7192d] focus:outline-none transition-colors resize-none"
                        placeholder="Any additional preferences or notes for your stylist..."
                        maxLength={1000}
                      />
                      <p id="hp-notes-count" className="mt-1 text-xs text-[#78716c]">{formData.notes.length}/1000 characters</p>
                    </div>
                  </div>

                  <div className="flex gap-3 mt-8">
                    <button
                      type="submit"
                      disabled={isSaving}
                      aria-busy={isSaving}
                      className="flex min-h-11 items-center gap-2 rounded-lg bg-[#d7192d] px-6 py-3 font-semibold text-[#141312] transition-colors hover:bg-[#a30e21] disabled:opacity-50"
                    >
                      {isSaving ? <><LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> Saving…</> : <><Save className="h-4 w-4" aria-hidden="true" /> Save Hair Passport</>}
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
                </form>
              </FadeIn>
            ) : passport ? (
              <motion.div
                key="view"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="glass-card rounded-lg p-6 lg:p-8 border border-[#d7192d]/30">
                  {/* Passport Header */}
                  <div className="flex items-start justify-between mb-8 pb-6 border-b border-[#2e2b26]">
                    <div>
                      <h2 className="text-2xl font-bold text-white mb-2 font-display">
                        {passport.currentStyle}
                      </h2>
                      <div className="flex items-center gap-3 text-sm text-[#78716c]">
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {daysSince !== null ? `${daysSince} days ago` : "Not recorded"}
                        </span>
                        {passport.satisfactionScore !== undefined && passport.satisfactionScore !== null && (
                          <span className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-[#ff5263]" fill="currentColor" />
                            {passport.satisfactionScore}/5
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Award className="w-8 h-8 text-[#ff5263]" />
                      <div className="text-right">
                        <p className="text-[#ff5263] text-xs font-semibold">MAINTENANCE</p>
                        <p className="text-white text-lg font-bold capitalize">{passport.maintenanceLevel}</p>
                      </div>
                    </div>
                  </div>

                  {/* Passport Details Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    <div className="rounded-lg border border-[#2e2b26] bg-[#141312] p-4">
                      <p className="text-[#78716c] text-xs font-medium mb-1">Sides</p>
                      <p className="text-white font-semibold">{passport.sideLength}</p>
                    </div>
                    <div className="rounded-lg border border-[#2e2b26] bg-[#141312] p-4">
                      <p className="text-[#78716c] text-xs font-medium mb-1">Top</p>
                      <p className="text-white font-semibold">{passport.topLength}</p>
                    </div>
                    <div className="rounded-lg border border-[#2e2b26] bg-[#141312] p-4">
                      <p className="text-[#78716c] text-xs font-medium mb-1">Neckline</p>
                      <p className="text-white font-semibold">{passport.necklinePreference}</p>
                    </div>
                    <div className="rounded-lg border border-[#2e2b26] bg-[#141312] p-4">
                      <p className="text-[#78716c] text-xs font-medium mb-1">Finish</p>
                      <p className="text-white font-semibold">{passport.finishType}</p>
                    </div>
                    <div className="rounded-lg border border-[#2e2b26] bg-[#141312] p-4">
                      <p className="text-[#78716c] text-xs font-medium mb-1">Texture</p>
                      <p className="text-white font-semibold capitalize">{passport.hairTexture}</p>
                    </div>
                    <div className="rounded-lg border border-[#2e2b26] bg-[#141312] p-4">
                      <p className="text-[#78716c] text-xs font-medium mb-1">Density</p>
                      <p className="text-white font-semibold capitalize">{passport.hairDensity}</p>
                    </div>
                    {passport.fadeType && (
                      <div className="rounded-lg border border-[#2e2b26] bg-[#141312] p-4">
                        <p className="text-[#78716c] text-xs font-medium mb-1">Fade Type</p>
                        <p className="text-white font-semibold">{passport.fadeType}</p>
                      </div>
                    )}
                    {passport.beardPreference && (
                      <div className="rounded-lg border border-[#2e2b26] bg-[#141312] p-4">
                        <p className="text-[#78716c] text-xs font-medium mb-1">Beard</p>
                        <p className="text-white font-semibold">{passport.beardPreference}</p>
                      </div>
                    )}
                    {passport.stylingProducts && (
                      <div className="rounded-lg border border-[#2e2b26] bg-[#141312] p-4">
                        <p className="text-[#78716c] text-xs font-medium mb-1">Products</p>
                        <p className="text-white font-semibold">{passport.stylingProducts}</p>
                      </div>
                    )}
                  </div>

                  {/* Additional Info */}
                  {passport.faceShape && (
                    <div className="mb-6">
                      <p className="text-[#78716c] text-xs font-medium mb-2">Face Shape</p>
                      <p className="text-white">{passport.faceShape}</p>
                    </div>
                  )}

                  {passport.notes && (
                    <div className="mb-6">
                      <p className="text-[#78716c] text-xs font-medium mb-2">Notes</p>
                      <p className="text-white">{passport.notes}</p>
                    </div>
                  )}

                  {/* Preferred Stylist */}
                  {passport.preferredStylistId && (
                    <div className="mb-6 rounded-lg border border-[#d7192d]/30 bg-[#d7192d]/10 p-4">
                      <p className="text-[#ff5263] text-xs font-semibold mb-1">PREFERRED STYLIST</p>
                      <p className="text-white font-semibold">
                        {stylists.find((s) => s.id === passport.preferredStylistId)?.name || "Unknown"}
                      </p>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setIsEditing(true)}
                      className="flex min-h-11 items-center gap-2 rounded-lg bg-[#d7192d] px-5 py-2.5 text-sm font-semibold text-[#141312] transition-colors hover:bg-[#a30e21]"
                    >
                      <Edit className="w-4 h-4" /> Update Passport
                    </button>
                    <button
                      type="button"
                      onClick={() => router.push("/barber-brief")}
                      className="flex min-h-11 items-center gap-2 rounded-lg border border-[#2e2b26] px-5 py-2.5 font-medium text-[#e0d8cd] transition-colors hover:border-[#d7192d]"
                    >
                      <FileText className="w-4 h-4" /> Generate Barber Brief
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="create"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="glass-card rounded-lg p-8 text-center">
                  <Shield className="w-16 h-16 text-[#ff5263] mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-white mb-3">Create Your Hair Passport</h2>
                  <p className="text-[#78716c] mb-6 max-w-md mx-auto">
                    Your Hair Passport is a permanent record of your hairstyle preferences, helping you communicate exactly what you want to your stylist.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="mx-auto flex min-h-11 items-center gap-2 rounded-lg bg-[#d7192d] px-6 py-3 font-semibold text-[#141312] transition-colors hover:bg-[#a30e21]"
                  >
                    <Sparkles className="w-4 h-4" /> Create Hair Passport
                  </button>
                </div>
              </motion.div>
            )}
            </AnimatePresence>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
