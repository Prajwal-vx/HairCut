"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Scissors,
  Clipboard,
  Download,
  Share2,
  Edit,
  Save,
  X,
  FileText,
  CheckCircle,
  Sparkles,
  LoaderCircle,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import MobileBookBar from "@/components/layout/MobileBookBar";
import { FadeIn } from "@/components/motion/FadeIn";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import type { BarberBrief } from "@/lib/types";
import PageLoading from "@/components/ui/PageLoading";

export default function BarberBriefPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const [barberBrief, setBarberBrief] = useState<BarberBrief | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingData, setLoadingData] = useState(true);
  const [missingPassport, setMissingPassport] = useState(false);
  const [copied, setCopied] = useState(false);

  const [formData, setFormData] = useState({
    requestedStyle: "",
    sidesInstruction: "",
    topInstruction: "",
    textureNote: "",
    hairlineNote: "",
    finishNote: "",
    maintenanceNote: "",
    referenceImageUrl: "",
    additionalNotes: "",
  });

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth");
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;

    fetch("/api/barber-brief", { credentials: "include" })
      .then(async (res) => {
        const data = await res.json().catch(() => null);
        if (!res.ok) {
          const message = data?.error || "Failed to load Barber Brief";
          if (res.status === 404 && /hair passport/i.test(message)) {
            setMissingPassport(true);
            return null;
          }
          throw new Error(message);
        }
        return data;
      })
      .then((data) => {
        if (!data) return;
        setMissingPassport(false);
        if (data.barberBrief) {
          setBarberBrief(data.barberBrief);
          setFormData({
            requestedStyle: data.barberBrief.requestedStyle,
            sidesInstruction: data.barberBrief.sidesInstruction,
            topInstruction: data.barberBrief.topInstruction,
            textureNote: data.barberBrief.textureNote,
            hairlineNote: data.barberBrief.hairlineNote,
            finishNote: data.barberBrief.finishNote,
            maintenanceNote: data.barberBrief.maintenanceNote,
            referenceImageUrl: data.barberBrief.referenceImageUrl || "",
            additionalNotes: data.barberBrief.additionalNotes || "",
          });
        } else if (data.error) {
          setError(data.error);
        }
      })
      .catch(() => setError("We couldn't load your Barber Brief. Please try again."))
      .finally(() => setLoadingData(false));
  }, [user]);

  const handleSave = async () => {
    if (!user) return;

    const reference = formData.referenceImageUrl.trim();
    if (reference) {
      try {
        const parsed = new URL(reference);
        if (
          reference.length > 2048 ||
          parsed.protocol !== "https:" ||
          parsed.hostname !== "images.unsplash.com" ||
          parsed.username ||
          parsed.password
        ) {
          throw new Error("Invalid reference URL");
        }
      } catch {
        setError("Reference image must be an https://images.unsplash.com URL under 2048 characters.");
        return;
      }
    }

    setIsSaving(true);
    setError(null);

    try {
      // Auto-generated briefs are returned with id "computed" and are not
      // stored yet, so they must be saved with POST before later PATCHes.
      const method = barberBrief && barberBrief.id !== "computed" ? "PATCH" : "POST";

      const response = await fetch("/api/barber-brief", {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to save Barber Brief");
      }

      setBarberBrief(data.barberBrief);
      setIsEditing(false);
      toast.success("Your Barber Brief has been saved.", "Saved");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopyToClipboard = async () => {
    if (!barberBrief) return;

    const text = `
BARBER BRIEF
${"=".repeat(40)}

REQUESTED STYLE
${barberBrief.requestedStyle}

SIDES
${barberBrief.sidesInstruction}

TOP
${barberBrief.topInstruction}

TEXTURE
${barberBrief.textureNote}

HAIRLINE
${barberBrief.hairlineNote}

FINISH
${barberBrief.finishNote}

MAINTENANCE
${barberBrief.maintenanceNote}

${barberBrief.additionalNotes ? `NOTES\n${barberBrief.additionalNotes}` : ""}
    `.trim();

    try {
      if (!navigator.clipboard) throw new Error("Clipboard is not available");
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("Your browser blocked clipboard access. Use Download instead.", "Could not copy");
    }
  };

  const handleDownload = () => {
    if (!barberBrief) return;

    const text = `
BARBER BRIEF
${"=".repeat(40)}

REQUESTED STYLE
${barberBrief.requestedStyle}

SIDES
${barberBrief.sidesInstruction}

TOP
${barberBrief.topInstruction}

TEXTURE
${barberBrief.textureNote}

HAIRLINE
${barberBrief.hairlineNote}

FINISH
${barberBrief.finishNote}

MAINTENANCE
${barberBrief.maintenanceNote}

${barberBrief.additionalNotes ? `NOTES\n${barberBrief.additionalNotes}` : ""}
    `.trim();

    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "barber-brief.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    if (!barberBrief) return;

    const text = `
BARBER BRIEF
${"=".repeat(40)}

REQUESTED STYLE
${barberBrief.requestedStyle}

SIDES
${barberBrief.sidesInstruction}

TOP
${barberBrief.topInstruction}

TEXTURE
${barberBrief.textureNote}

HAIRLINE
${barberBrief.hairlineNote}

FINISH
${barberBrief.finishNote}

MAINTENANCE
${barberBrief.maintenanceNote}

${barberBrief.additionalNotes ? `NOTES\n${barberBrief.additionalNotes}` : ""}
    `.trim();

    if (navigator.share) {
      try {
        await navigator.share({
          title: "My Barber Brief",
          text,
        });
      } catch {
        // User cancelled or error
      }
    } else {
      handleCopyToClipboard();
    }
  };

  if (loading) return <PageLoading label="Loading your barber brief" />;
  if (!user) return <PageLoading label="Taking you to sign in" />;
  if (loadingData) return <PageLoading label="Loading your barber brief" />;

  if (missingPassport) {
    return (
      <>
        <Navbar />
        <MobileBookBar />
        <main className="min-h-screen px-4 pb-24 pt-28 lg:pb-0" role="alert">
          <div className="mx-auto max-w-xl rounded-lg border border-[#6b493b] bg-[#211713] p-6 text-center sm:p-8">
            <FileText className="mx-auto mb-4 h-12 w-12 text-[#ff5263]" aria-hidden="true" />
            <h1 className="font-display text-2xl font-bold text-white">Create your Hair Passport first</h1>
            <p className="mt-3 text-sm leading-7 text-[#d0c5b9]">
              Your Barber Brief is generated from your Hair Passport. Add your preferences once, then come back to build the brief.
            </p>
            <Link href="/passport" className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#d7192d] px-6 py-3 text-sm font-semibold text-white hover:bg-[#a30e21]">
              Create Hair Passport <Sparkles className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <MobileBookBar />
      <main className="min-h-screen pb-24 lg:pb-0">
        <section className="px-4 pb-16 pt-32">
          <div className="max-w-3xl mx-auto">
            {/* Header */}
            <FadeIn className="mb-8">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-5 h-5 text-[#ff5263]" />
                <span className="text-[#ff5263] text-xs font-semibold tracking-[0.25em] uppercase">
                  Show Your Barber
                </span>
              </div>
              <h1 className="text-4xl font-bold text-white mb-2 font-display">
                Barber Brief
              </h1>
              <p className="text-[#78716c] text-sm">
                A clear, professional instruction card for your stylist
              </p>
            </FadeIn>

            {error && (
              <div role="alert" className="mb-6 rounded-lg border border-red-800/50 bg-red-900/20 px-4 py-3 text-red-200">
                {error}
              </div>
            )}

            {isEditing ? (
              <FadeIn>
                <div className="glass-card rounded-lg p-6 lg:p-8">
                  <h2 className="text-xl font-bold text-white mb-6">Edit Your Barber Brief</h2>

                  <div className="space-y-6">
                    <div>
                      <label htmlFor="bb-requested-style" className="block text-[#b0a090] text-sm font-medium mb-2">Requested Style</label>
                      <input
                        id="bb-requested-style"
                        type="text"
                        value={formData.requestedStyle}
                        onChange={(e) => setFormData({ ...formData, requestedStyle: e.target.value })}
                        className="w-full bg-[#141312] border border-[#2e2b26] rounded-lg px-4 py-3 text-white focus:border-[#d7192d] focus:outline-none transition-colors"
                        placeholder="e.g., Low Taper + Textured Top"
                      />
                    </div>

                    <div>
                      <label htmlFor="bb-sides" className="block text-[#b0a090] text-sm font-medium mb-2">Sides</label>
                      <textarea
                        id="bb-sides"
                        value={formData.sidesInstruction}
                        onChange={(e) => setFormData({ ...formData, sidesInstruction: e.target.value })}
                        rows={2}
                        className="w-full bg-[#141312] border border-[#2e2b26] rounded-lg px-4 py-3 text-white focus:border-[#d7192d] focus:outline-none transition-colors resize-none"
                        placeholder="e.g., Low taper, #2 to #1 blend"
                      />
                    </div>

                    <div>
                      <label htmlFor="bb-top" className="block text-[#b0a090] text-sm font-medium mb-2">Top</label>
                      <textarea
                        id="bb-top"
                        value={formData.topInstruction}
                        onChange={(e) => setFormData({ ...formData, topInstruction: e.target.value })}
                        rows={2}
                        className="w-full bg-[#141312] border border-[#2e2b26] rounded-lg px-4 py-3 text-white focus:border-[#d7192d] focus:outline-none transition-colors resize-none"
                        placeholder="e.g., Keep medium length, add texture"
                      />
                    </div>

                    <div>
                      <label htmlFor="bb-texture" className="block text-[#b0a090] text-sm font-medium mb-2">Texture</label>
                      <textarea
                        id="bb-texture"
                        value={formData.textureNote}
                        onChange={(e) => setFormData({ ...formData, textureNote: e.target.value })}
                        rows={2}
                        className="w-full bg-[#141312] border border-[#2e2b26] rounded-lg px-4 py-3 text-white focus:border-[#d7192d] focus:outline-none transition-colors resize-none"
                        placeholder="e.g., Natural/slightly messy"
                      />
                    </div>

                    <div>
                      <label htmlFor="bb-hairline" className="block text-[#b0a090] text-sm font-medium mb-2">Hairline</label>
                      <textarea
                        id="bb-hairline"
                        value={formData.hairlineNote}
                        onChange={(e) => setFormData({ ...formData, hairlineNote: e.target.value })}
                        rows={2}
                        className="w-full bg-[#141312] border border-[#2e2b26] rounded-lg px-4 py-3 text-white focus:border-[#d7192d] focus:outline-none transition-colors resize-none"
                        placeholder="e.g., Keep natural"
                      />
                    </div>

                    <div>
                      <label htmlFor="bb-finish" className="block text-[#b0a090] text-sm font-medium mb-2">Finish</label>
                      <textarea
                        id="bb-finish"
                        value={formData.finishNote}
                        onChange={(e) => setFormData({ ...formData, finishNote: e.target.value })}
                        rows={2}
                        className="w-full bg-[#141312] border border-[#2e2b26] rounded-lg px-4 py-3 text-white focus:border-[#d7192d] focus:outline-none transition-colors resize-none"
                        placeholder="e.g., Matte finish"
                      />
                    </div>

                    <div>
                      <label htmlFor="bb-maintenance" className="block text-[#b0a090] text-sm font-medium mb-2">Maintenance</label>
                      <textarea
                        id="bb-maintenance"
                        value={formData.maintenanceNote}
                        onChange={(e) => setFormData({ ...formData, maintenanceNote: e.target.value })}
                        rows={2}
                        className="w-full bg-[#141312] border border-[#2e2b26] rounded-lg px-4 py-3 text-white focus:border-[#d7192d] focus:outline-none transition-colors resize-none"
                        placeholder="e.g., Low maintenance"
                      />
                    </div>

                    <div>
                      <label htmlFor="bb-reference-url" className="block text-[#b0a090] text-sm font-medium mb-2">Reference Image URL (Optional)</label>
                      <input
                        id="bb-reference-url"
                        type="url"
                        value={formData.referenceImageUrl}
                        onChange={(e) => setFormData({ ...formData, referenceImageUrl: e.target.value })}
                        className="w-full bg-[#141312] border border-[#2e2b26] rounded-lg px-4 py-3 text-white focus:border-[#d7192d] focus:outline-none transition-colors"
                        placeholder="https://images.unsplash.com/..."
                      />
                    </div>

                    <div>
                      <label htmlFor="bb-additional-notes" className="block text-[#b0a090] text-sm font-medium mb-2">Additional Notes (Optional)</label>
                      <textarea
                        id="bb-additional-notes"
                        value={formData.additionalNotes}
                        onChange={(e) => setFormData({ ...formData, additionalNotes: e.target.value })}
                        aria-describedby="bb-additional-notes-count"
                        rows={3}
                        className="w-full bg-[#141312] border border-[#2e2b26] rounded-lg px-4 py-3 text-white focus:border-[#d7192d] focus:outline-none transition-colors resize-none"
                        placeholder="Any additional instructions..."
                        maxLength={500}
                      />
                      <p id="bb-additional-notes-count" className="mt-1 text-xs text-[#78716c]">{formData.additionalNotes.length}/500 characters</p>
                    </div>
                  </div>

                  <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={handleSave}
                      disabled={isSaving}
                      aria-busy={isSaving}
                      className="flex min-h-11 items-center gap-2 rounded-lg bg-[#d7192d] px-6 py-3 font-semibold text-[#141312] transition-colors hover:bg-[#a30e21] disabled:opacity-50"
                    >
                      {isSaving ? <><LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> Saving…</> : <><Save className="h-4 w-4" aria-hidden="true" /> Save Brief</>}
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
            ) : barberBrief ? (
              <FadeIn>
                <div className="glass-card rounded-lg p-6 lg:p-8 border border-[#d7192d]/30">
                  {/* Brief Header */}
                  <div className="text-center mb-8 pb-6 border-b border-[#2e2b26]">
                    <div className="inline-flex items-center gap-2 bg-[#d7192d]/10 border border-[#d7192d]/30 rounded-full px-4 py-2 mb-4">
                      <Scissors className="w-4 h-4 text-[#ff5263]" />
                      <span className="text-[#ff5263] text-xs font-semibold">BARBER BRIEF</span>
                    </div>
                    <h2 className="text-3xl font-bold text-white mb-2 font-display">
                      {barberBrief.requestedStyle}
                    </h2>
                    <p className="text-[#78716c] text-sm">Show this to your stylist for the perfect cut</p>
                  </div>

                  {/* Brief Content */}
                  <div className="space-y-6 mb-8">
                    <div className="rounded-lg border border-[#2e2b26] bg-[#141312] p-5">
                      <p className="text-[#ff5263] text-xs font-semibold mb-2">SIDES</p>
                      <p className="text-white">{barberBrief.sidesInstruction}</p>
                    </div>

                    <div className="rounded-lg border border-[#2e2b26] bg-[#141312] p-5">
                      <p className="text-[#ff5263] text-xs font-semibold mb-2">TOP</p>
                      <p className="text-white">{barberBrief.topInstruction}</p>
                    </div>

                    <div className="rounded-lg border border-[#2e2b26] bg-[#141312] p-5">
                      <p className="text-[#ff5263] text-xs font-semibold mb-2">TEXTURE</p>
                      <p className="text-white">{barberBrief.textureNote}</p>
                    </div>

                    <div className="rounded-lg border border-[#2e2b26] bg-[#141312] p-5">
                      <p className="text-[#ff5263] text-xs font-semibold mb-2">HAIRLINE</p>
                      <p className="text-white">{barberBrief.hairlineNote}</p>
                    </div>

                    <div className="rounded-lg border border-[#2e2b26] bg-[#141312] p-5">
                      <p className="text-[#ff5263] text-xs font-semibold mb-2">FINISH</p>
                      <p className="text-white">{barberBrief.finishNote}</p>
                    </div>

                    <div className="rounded-lg border border-[#2e2b26] bg-[#141312] p-5">
                      <p className="text-[#ff5263] text-xs font-semibold mb-2">MAINTENANCE</p>
                      <p className="text-white">{barberBrief.maintenanceNote}</p>
                    </div>

                    {barberBrief.referenceImageUrl && (
                      <div className="rounded-lg border border-[#2e2b26] bg-[#141312] p-5">
                        <p className="text-[#ff5263] text-xs font-semibold mb-3">REFERENCE</p>
                        <Image
                          src={barberBrief.referenceImageUrl}
                          alt="Reference"
                          width={1200}
                          height={600}
                          sizes="(max-width: 768px) 100vw, 50vw"
                          className="w-full h-48 object-cover rounded-lg"
                        />
                      </div>
                    )}

                    {barberBrief.additionalNotes && (
                      <div className="rounded-lg border border-[#2e2b26] bg-[#141312] p-5">
                        <p className="text-[#ff5263] text-xs font-semibold mb-2">NOTES</p>
                        <p className="text-white">{barberBrief.additionalNotes}</p>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => void handleCopyToClipboard()}
                      className="flex min-h-11 items-center gap-2 rounded-lg bg-[#d7192d] px-5 py-2.5 text-sm font-semibold text-[#141312] transition-colors hover:bg-[#a30e21]"
                    >
                      {copied ? (
                        <>
                          <CheckCircle className="h-4 w-4" aria-hidden="true" /> Copied!
                        </>
                      ) : (
                        <>
                          <Clipboard className="h-4 w-4" aria-hidden="true" /> Copy to Clipboard
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleDownload}
                      className="flex min-h-11 items-center gap-2 rounded-lg border border-[#2e2b26] px-5 py-2.5 font-medium text-[#e0d8cd] transition-colors hover:border-[#d7192d]"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" /> Download
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleShare()}
                      className="flex min-h-11 items-center gap-2 rounded-lg border border-[#2e2b26] px-5 py-2.5 font-medium text-[#e0d8cd] transition-colors hover:border-[#d7192d]"
                    >
                      <Share2 className="h-4 w-4" aria-hidden="true" /> Share
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditing(true)}
                      className="flex min-h-11 items-center gap-2 rounded-lg border border-[#2e2b26] px-5 py-2.5 font-medium text-[#e0d8cd] transition-colors hover:border-[#d7192d]"
                    >
                      <Edit className="h-4 w-4" aria-hidden="true" /> Edit
                    </button>
                    <p role="status" aria-live="polite" className="sr-only">{copied ? "Barber brief copied to clipboard." : ""}</p>
                  </div>
                </div>
              </FadeIn>
            ) : (
              <FadeIn>
                <div className="glass-card rounded-lg p-8 text-center">
                  <FileText className="w-16 h-16 text-[#ff5263] mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-white mb-3">Create Your Barber Brief</h2>
                  <p className="text-[#78716c] mb-6 max-w-md mx-auto">
                    Generate a professional instruction card for your stylist based on your Hair Passport preferences.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="mx-auto flex min-h-11 items-center gap-2 rounded-lg bg-[#d7192d] px-6 py-3 font-semibold text-[#141312] transition-colors hover:bg-[#a30e21]"
                  >
                    <Sparkles className="w-4 h-4" /> Create Barber Brief
                  </button>
                </div>
              </FadeIn>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
