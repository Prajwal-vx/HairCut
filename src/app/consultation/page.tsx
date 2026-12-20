"use client";

import { useCallback, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Scissors,
  CheckCircle2,
  RefreshCw,
  ArrowRight,
  ArrowLeft,
  Calendar,
  Award,
  Clock,
  Leaf,
  Zap,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { computeConsultationRecommendation } from "@/modules/consultation/consultationEngine";
import FaceShapeSilhouette from "@/components/ui/FaceShapeSilhouette";
import type { DiagnosisResult, FaceShape, HairGoal, HairTexture } from "@/modules/consultation/consultationTypes";

function handleRadioKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
  if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(event.key)) return;
  event.preventDefault();
  const group = event.currentTarget.closest('[role="radiogroup"]');
  const radios = Array.from(group?.querySelectorAll<HTMLButtonElement>('[role="radio"]') || []);
  const index = radios.indexOf(event.currentTarget);
  if (index === -1 || radios.length === 0) return;
  const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
  const next = radios[(index + step + radios.length) % radios.length];
  next.focus();
  next.click();
}

export default function ConsultationPage() {
  const [step, setStep] = useState<number>(1);
  const [faceShape, setFaceShape] = useState<FaceShape>("oval");
  const [hairTexture, setHairTexture] = useState<HairTexture>("straight");
  const [hairGoal, setHairGoal] = useState<HairGoal>("clean");
  const [genderPreference, setGenderPreference] = useState<"mens" | "womens" | "unisex">("unisex");
  const [result, setResult] = useState<DiagnosisResult | null>(null);

  // AnimatePresence mounts the next step after a delay, so focus the heading
  // when that heading actually mounts instead of in an effect on `step`.
  const focusHeading = useCallback((node: HTMLHeadingElement | null) => {
    if (node) node.focus();
  }, []);

  const calculateRecommendation = () => {
    setResult(computeConsultationRecommendation({ faceShape, hairTexture, hairGoal, genderPreference }));
    setStep(5);
  };

  const retakeDiagnostic = () => {
    setFaceShape("oval");
    setHairTexture("straight");
    setHairGoal("clean");
    setGenderPreference("unisex");
    setResult(null);
    setStep(1);
  };

  return (
    <div className="min-h-screen bg-[#0d0c0b] text-[#e0d8cd] flex flex-col font-sans selection:bg-[#d7192d] selection:text-[#0d0c0b]">
      <Navbar />

      <main className="flex-1 pt-10 pb-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#d7192d]/10 border border-[#d7192d]/30 text-[#ff5263] text-xs uppercase tracking-widest font-semibold mb-3">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Uptown Style &amp; Face Shape Diagnostic
          </div>
          <h1 className="text-3xl sm:text-5xl font-display font-bold text-white tracking-tight">
            Discover Your Signature Look
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#a09080] max-w-2xl mx-auto leading-relaxed">
            Answer 4 quick styling questions. Our diagnostic engine cross-analyzes facial geometry,
            hair texture, and lifestyle maintenance to pair you with the ideal cut and master stylist.
          </p>
        </div>

        {/* Progress Tracker */}
        {step < 5 && (
          <div className="mb-10 max-w-xl mx-auto">
            <div className="flex items-center justify-between text-xs text-[#a09080] mb-2 font-medium">
              <span>Step {step} of 4</span>
              <span>
                {step === 1 && "Vibe & Style Category"}
                {step === 2 && "Face Outline"}
                {step === 3 && "Natural Hair Texture"}
                {step === 4 && "Primary Goal & Routine"}
              </span>
            </div>
            <div
              className="w-full bg-[#1e1c19] h-2 rounded-full overflow-hidden border border-[#2e2b26]"
              role="progressbar"
              aria-label="Style diagnostic progress"
              aria-valuemin={1}
              aria-valuemax={4}
              aria-valuenow={step}
            >
              <motion.div
                className="h-full bg-[#d7192d]"
                initial={{ width: "25%" }}
                animate={{ width: `${(step / 4) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>
        )}

        {/* Questionnaire Steps */}
        <div className="relative overflow-hidden rounded-lg border border-[#ded5c8] bg-white p-6 sm:p-10">
          <AnimatePresence mode="wait">
            {/* Step 1: Category Preference */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                <div>
                  <h2 ref={focusHeading} tabIndex={-1} className="text-xl sm:text-2xl font-display font-semibold text-white outline-none">
                    What styling category best describes your target look?
                  </h2>
                  <p className="text-xs sm:text-sm text-[#a09080] mt-1">
                    Select your preferred service domain so we tailor cut lengths and barber techniques.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4" role="radiogroup" aria-label="Style category">
                  {[
                    { id: "mens", title: "Barber / Short Cuts", desc: "Fades, tapers, beard sculpts, textured crops", icon: Scissors },
                    { id: "womens", title: "Salon / Long Layers & Color", desc: "Bobs, balayage, curtain bangs, blowouts", icon: Sparkles },
                    { id: "unisex", title: "Unisex / Treatment & Care", desc: "Keratin, scalp detox, modern gender-neutral styling", icon: Leaf },
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      role="radio"
                      onKeyDown={handleRadioKeyDown}
                      aria-checked={genderPreference === cat.id}
                      tabIndex={genderPreference === cat.id ? 0 : -1}
                      onClick={() => setGenderPreference(cat.id as "mens" | "womens" | "unisex")}
                      className={`flex min-h-11 flex-col justify-between rounded-lg border p-5 text-left transition-colors ${
                        genderPreference === cat.id
                          ? "border-[#b41429] bg-[#f7f3ec] text-[#2c2823]"
                          : "border-[#ded5c8] bg-white text-[#645b50] hover:border-[#b41429]"
                      }`}
                    >
                      <div>
                        <cat.icon className="mb-3 h-6 w-6 text-[#b41429]" strokeWidth={1.6} aria-hidden="true" />
                        <h3 className="font-semibold text-base text-white">{cat.title}</h3>
                        <p className="text-xs text-[#8c827a] mt-1 leading-relaxed">{cat.desc}</p>
                      </div>
                      {genderPreference === cat.id && (
                        <div className="mt-4 flex items-center gap-1.5 text-xs text-[#ff5263] font-medium">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Selected
                        </div>
                      )}
                    </button>
                  ))}
                </div>

                <div className="flex justify-end pt-4">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#b41429] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#8e1022]"
                  >
                    Next: Face Shape <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 2: Face Shape */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                <div>
                  <h2 ref={focusHeading} tabIndex={-1} className="text-xl sm:text-2xl font-display font-semibold text-white outline-none">
                    Which face outline is closest to yours?
                  </h2>
                  <p className="text-xs sm:text-sm text-[#a09080] mt-1">
                    Match the shape of your face, not your hairstyle. Pull your hair back or use a mirror and compare your cheekbones and jawline.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" role="radiogroup" aria-label="Face shape">
                  {[
                    { id: "oval", name: "Oval", clue: "Longer than it is wide, with a softly rounded jaw and no sharp corners." },
                    { id: "square", name: "Square", clue: "Forehead, cheekbones, and jaw are about equal width, with a strong jawline." },
                    { id: "round", name: "Round", clue: "Width and length are nearly equal, with soft curves and fuller cheeks." },
                    { id: "heart", name: "Heart", clue: "Broader forehead and cheekbones tapering to a narrower, pointed chin." },
                    { id: "diamond", name: "Diamond", clue: "Narrow forehead and jaw, with the widest point at the cheekbones." },
                  ].map((shape) => {
                    const selected = faceShape === shape.id;
                    return (
                      <button
                        key={shape.id}
                        type="button"
                        role="radio"
                        onKeyDown={handleRadioKeyDown}
                        aria-checked={selected}
                        tabIndex={selected ? 0 : -1}
                        onClick={() => setFaceShape(shape.id as FaceShape)}
                        className={`relative min-h-11 rounded-lg border p-4 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff5263] ${
                          selected
                            ? "border-[#b41429] bg-[#f7f3ec]"
                            : "border-[#ded5c8] bg-white hover:border-[#b41429]"
                        }`}
                      >
                        {selected && (
                          <CheckCircle2 className="absolute right-3 top-3 h-4 w-4 text-[#b41429]" aria-hidden="true" />
                        )}
                        <div className="flex items-start gap-3">
                          <span className="flex h-14 w-12 flex-none items-center justify-center rounded-md border border-[#ded5c8] bg-white text-[#b41429]">
                            <FaceShapeSilhouette shape={shape.id as FaceShape} className="h-10 w-8" />
                          </span>
                          <span className="min-w-0 pr-4">
                            <span className="block font-semibold text-base text-[#2c2823]">{shape.name}</span>
                            <span className="mt-1 block text-xs leading-relaxed text-[#645b50]">{shape.clue}</span>
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <p className="text-xs leading-relaxed text-[#645b50]">
                  Still unsure? Pick the closest outline. Your stylist confirms the shape in person before we cut.
                </p>

                <div className="flex justify-between items-center pt-4">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#ded5c8] px-4 py-2.5 text-sm font-medium text-[#645b50] transition-colors hover:text-[#2c2823]"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#b41429] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#8e1022]"
                  >
                    Next: Hair Texture <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 3: Hair Texture */}
            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                <div>
                  <h2 ref={focusHeading} tabIndex={-1} className="text-xl sm:text-2xl font-display font-semibold text-white outline-none">
                    What is your natural hair texture?
                  </h2>
                  <p className="text-xs sm:text-sm text-[#a09080] mt-1">
                    This determines weight removal, thinning shear necessity, and product hold strength.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" role="radiogroup" aria-label="Hair texture">
                  {[
                    { id: "straight", name: "Straight (1A–1C)", desc: "Lies flat without curls, shows clean scissor graduation clearly." },
                    { id: "wavy", name: "Wavy (2A–2C)", desc: "S-shaped wave patterns, natural body, responds well to texturizing." },
                    { id: "curly", name: "Curly (3A–3C)", desc: "Defined spirals or loops, requires hydration and curl perimeter shaping." },
                    { id: "coily", name: "Coily / Dense (4A–4C)", desc: "Tight zigzag curls or compact coils requiring gentle detangling and moisture." },
                  ].map((tex) => (
                    <button
                      key={tex.id}
                      type="button"
                      role="radio"
                      onKeyDown={handleRadioKeyDown}
                      aria-checked={hairTexture === tex.id}
                      tabIndex={hairTexture === tex.id ? 0 : -1}
                      onClick={() => setHairTexture(tex.id as HairTexture)}
                      className={`min-h-11 rounded-lg border p-5 text-left transition-colors ${
                        hairTexture === tex.id
                          ? "border-[#b41429] bg-[#f7f3ec] text-[#2c2823]"
                          : "border-[#ded5c8] bg-white text-[#645b50] hover:border-[#b41429]"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-white text-sm sm:text-base">{tex.name}</span>
                        {hairTexture === tex.id && <CheckCircle2 className="w-4 h-4 text-[#ff5263]" />}
                      </div>
                      <p className="text-xs text-[#8c827a] leading-relaxed">{tex.desc}</p>
                    </button>
                  ))}
                </div>

                <div className="flex justify-between items-center pt-4">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#ded5c8] px-4 py-2.5 text-sm font-medium text-[#645b50] transition-colors hover:text-[#2c2823]"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#b41429] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#8e1022]"
                  >
                    Next: Style Goal <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 4: Primary Goal */}
            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                <div>
                  <h2 ref={focusHeading} tabIndex={-1} className="text-xl sm:text-2xl font-display font-semibold text-white outline-none">
                    What is your number one styling goal?
                  </h2>
                  <p className="text-xs sm:text-sm text-[#a09080] mt-1">
                    Help us balance aesthetic impact with your everyday morning routine.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" role="radiogroup" aria-label="Primary hair goal">
                  {[
                    { id: "clean", name: "Sharp, Professional & Neat", desc: "Crisp outlines, zero-fade precision, or refined office-ready texture." },
                    { id: "volume", name: "Maximum Volume & Movement", desc: "Dynamic face-framing layers and root lift for bounce and life." },
                    { id: "low_maintenance", name: "Low-Maintenance Wash & Go", desc: "Effortless shape that looks great right out of bed or the shower." },
                    { id: "fashion_forward", name: "Trendsetting & Dimensional Color", desc: "Balayage, artistic fades, or modern statement cuts." },
                    { id: "hair_health", name: "Scalp Health & Frizz Elimination", desc: "Deep silk therapy, keratin smoothing, and organic revitalization." },
                  ].map((goal) => (
                    <button
                      key={goal.id}
                      type="button"
                      role="radio"
                      onKeyDown={handleRadioKeyDown}
                      aria-checked={hairGoal === goal.id}
                      tabIndex={hairGoal === goal.id ? 0 : -1}
                      onClick={() => setHairGoal(goal.id as HairGoal)}
                      className={`min-h-11 rounded-lg border p-5 text-left transition-colors ${
                        hairGoal === goal.id
                          ? "border-[#b41429] bg-[#f7f3ec] text-[#2c2823]"
                          : "border-[#ded5c8] bg-white text-[#645b50] hover:border-[#b41429]"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-white text-base">{goal.name}</span>
                        {hairGoal === goal.id && <CheckCircle2 className="w-4 h-4 text-[#ff5263]" />}
                      </div>
                      <p className="text-xs text-[#8c827a] leading-relaxed">{goal.desc}</p>
                    </button>
                  ))}
                </div>

                <div className="flex justify-between items-center pt-4">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#ded5c8] px-4 py-2.5 text-sm font-medium text-[#645b50] transition-colors hover:text-[#2c2823]"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
                  </button>
                  <button
                    type="button"
                    onClick={calculateRecommendation}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#b41429] px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#8e1022]"
                  >
                    <Sparkles className="h-4 w-4" aria-hidden="true" /> Generate My Diagnostic Plan
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 5: Diagnosis Result Card */}
            {step === 5 && result && (
              <motion.div
                key="step5"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35 }}
                className="space-y-8"
              >
                {/* Result Top Banner */}
                <div className="flex flex-col justify-between gap-4 border-b border-[#ded5c8] pb-6 md:flex-row md:items-center">
                  <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#22c55e]/10 border border-[#22c55e]/30 text-[#22c55e] text-xs font-semibold uppercase tracking-wider mb-2">
                      <Zap className="w-3.5 h-3.5" /> {result.matchScore}% Aesthetic Match Found
                    </div>
                    <h2 ref={focusHeading} tabIndex={-1} className="text-2xl sm:text-4xl font-display font-bold text-white outline-none">
                      {result.title}
                    </h2>
                    <p className="text-sm sm:text-base text-[#ff5263] mt-1 font-medium">
                      {result.subtitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={retakeDiagnostic}
                    className="inline-flex min-h-11 items-center gap-2 self-start rounded-lg border border-[#ded5c8] px-3.5 py-2 text-sm font-medium text-[#645b50] transition-colors hover:text-[#b41429] md:self-auto"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Retake Diagnostic
                  </button>
                </div>

                {/* Main Split: Photo + Analysis */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Photo & Fast Stats */}
                  <div className="lg:col-span-5 space-y-4">
                    <div className="relative aspect-[4/5] overflow-hidden rounded-lg border border-[#ded5c8]">
                      <Image
                        src={result.sampleImage}
                        alt={result.title}
                        fill
                        sizes="(max-width: 1024px) 100vw, 42vw"
                        quality={75}
                        className="object-cover"
                      />
                      <div className="image-scrim absolute inset-0 flex items-end p-5">
                        <div className="text-white">
                          <p className="text-xs uppercase tracking-widest text-[#ff5263] font-semibold">Closest Face Shape</p>
                          <p className="text-sm font-medium">{result.faceShape} Face &bull; {result.hairTexture} Hair</p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3 rounded-lg border border-[#ded5c8] bg-white p-4">
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="text-[#8c827a] flex items-center gap-1.5">
                          <Calendar className="w-4 h-4 text-[#ff5263]" /> Recommended Trim Cycle:
                        </span>
                        <span className="font-semibold text-white">Every {result.maintenanceIntervalDays} Days</span>
                      </div>
                      <div className="flex items-center justify-between text-xs sm:text-sm pt-2 border-t border-[#2e2b26]">
                        <span className="text-[#8c827a] flex items-center gap-1.5">
                          <Award className="w-4 h-4 text-[#ff5263]" /> Suggested Product:
                        </span>
                        <span className="font-semibold text-[#e0d8cd]">{result.productSuggestion}</span>
                      </div>
                    </div>
                  </div>

                  {/* Why it works + Tips + Booking */}
                  <div className="lg:col-span-7 space-y-6">
                    <div className="rounded-lg border border-[#ded5c8] bg-white p-5">
                      <h3 className="text-base font-semibold text-white mb-2">Architectural Assessment</h3>
                      <p className="text-xs sm:text-sm text-[#a09080] leading-relaxed">
                        {result.description}
                      </p>
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold uppercase tracking-wider text-[#ff5263] mb-3">
                        Why this cut complements your face geometry
                      </h3>
                      <ul className="space-y-2">
                        {result.whyItWorks.map((w, idx) => (
                          <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#e0d8cd]">
                            <CheckCircle2 className="w-4 h-4 text-[#ff5263] shrink-0 mt-0.5" />
                            <span>{w}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold uppercase tracking-wider text-[#ff5263] mb-3">
                        Styling tips
                      </h3>
                      <ul className="space-y-2">
                        {result.stylingTips.map((tip, idx) => (
                          <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#a09080]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#d7192d] shrink-0 mt-2" />
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Matched Specialist Box */}
                    <div className="flex flex-col items-start justify-between gap-4 rounded-lg border border-[#ded5c8] bg-[#f7f3ec] p-5 sm:flex-row sm:items-center">
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-[#b41429]">
                          Assigned Master Specialist
                        </span>
                        <h4 className="text-lg font-bold text-white mt-0.5">{result.recommendedStylistName}</h4>
                        <p className="text-xs text-[#8c827a]">
                          Specializes in your exact profile and service ({result.recommendedServiceName})
                        </p>
                      </div>
                      <Link
                        href={`/book?service=${encodeURIComponent(result.recommendedServiceId)}&stylist=${encodeURIComponent(result.recommendedStylistId)}`}
                        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#b41429] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#8e1022] sm:w-auto"
                      >
                        <Scissors className="h-4 w-4" aria-hidden="true" /> Book This Look Now
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Diagnostic Assurance Notice */}
        <div className="mt-12 text-center text-xs text-[#6e665e] flex items-center justify-center gap-2">
          <Clock className="h-4 w-4" aria-hidden="true" />
          Every Uptown Hair cut includes an in-person mirror consultation to tailor micro-angles prior to scissor contact.
        </div>
      </main>

      <Footer />
    </div>
  );
}
