"use client";
import Link from "next/link";
import { BookOpen, Handshake, Leaf, Scissors, Sparkles } from "lucide-react";
import PublicPageChrome from "@/components/layout/PublicPageChrome";
import { FadeIn, AnimatedCounter } from "@/components/motion/FadeIn";
import { PageHeader } from "@/components/ui/PageHeader";

const valuesIcons = [Sparkles, Leaf, Handshake, BookOpen];

const timeline = [
  { year: "2023", title: "Doors Open", desc: "Uptown Hair launched at Ratan Complex, Bhadrapur Bus Stand, Birtamode with 2 stylists and a clear vision for inclusive, premium grooming." },
  { year: "2024", title: "Team Expands", desc: "Welcomed specialists Rohan (texture cuts) and Anita (scalp therapy). Introduced luxe colour services and premium treatment menu." },
  { year: "2025", title: "Digital Booking Launch", desc: "Launched online appointment booking, the Style Streak loyalty system, and the 35-day automated grooming reminder for our growing community." },
  { year: "2026", title: "2,000 Happy Clients", desc: "Celebrating our community milestone. Full-service premium salon experience available for every person, every hair type, every style." },
];

const values = [
  { title: "Inclusive by Design", desc: "No gender sections, no judgment. Every seat at our chair welcomes everyone equally." },
  { title: "Quality Products", desc: "We use and recommend premium, cruelty-free products that care for your hair and scalp long-term." },
  { title: "Community First", desc: "Proudly local to Birtamode. We reinvest in our community through local hiring and events." },
  { title: "Always Learning", desc: "Our stylists train continuously on global trends to bring the world's best techniques to Jhapa." },
];

export default function AboutPage() {
  return (
    <PublicPageChrome>
      <main className="min-h-screen pb-24 lg:pb-0">
        <PageHeader
          eyebrow="Our Story"
          title={<><span>Born in Birtamode.</span><br /><span>Built for Everyone</span></>}
          description="Uptown Hair started with a simple belief: great hair knows no gender. Every person deserves equal care, skill, and warmth."
        />

        <section className="border-y border-[#ded5c8] bg-[#fffdf8] py-14">
          <div className="page-shell grid grid-cols-2 gap-8 lg:grid-cols-4">
            {[{ value: 3, suffix: "+", label: "Years of Excellence" }, { value: 2000, suffix: "+", label: "Clients Transformed" }, { value: 4, suffix: "", label: "Expert Stylists" }, { value: 15, suffix: "+", label: "Premium Services" }].map((s) => (
              <div key={s.label} className="text-center">
                <p className="text-[#ff5263] text-4xl font-bold font-display">
                  <AnimatedCounter to={s.value} suffix={s.suffix} />
                </p>
                <p className="text-[#78716c] text-sm mt-2">{s.label}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="page-shell py-20 sm:py-24">
          <FadeIn className="mb-12 text-center">
            <span className="text-[#ff5263] text-xs font-semibold uppercase tracking-[0.22em]">Our Values</span>
            <h2 className="mt-3 font-display text-3xl font-bold text-[#2c2823] sm:text-4xl">What We Stand For</h2>
          </FadeIn>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v, i) => {
              const Icon = valuesIcons[i];
              return (
                <FadeIn key={v.title} delay={i * 0.1}>
                  <div className="flex h-full flex-col rounded-lg border border-[#ded5c8] bg-white p-6 text-center">
                    <Icon className="mx-auto mb-4 h-6 w-6 text-[#b41429]" strokeWidth={1.6} aria-hidden="true" />
                    <h3 className="mb-2 font-semibold text-[#2c2823]">{v.title}</h3>
                    <p className="text-sm leading-6 text-[#645b50]">{v.desc}</p>
                  </div>
                </FadeIn>
              );
            })}
          </div>
        </section>

        <section className="bg-[#f0e9de] py-20 sm:py-24">
          <div className="page-shell max-w-3xl">
            <FadeIn className="mb-12 text-center">
              <span className="text-[#b41429] text-xs font-semibold uppercase tracking-[0.22em]">Our Journey</span>
              <h2 className="mt-3 font-display text-3xl font-bold text-[#2c2823] sm:text-4xl">From Dream to Reality</h2>
            </FadeIn>
            <div className="relative">
              <div className="absolute bottom-0 left-6 top-0 w-px bg-[#ded5c8] sm:left-8" aria-hidden="true" />
              {timeline.map((item, i) => (
                <FadeIn key={item.year} delay={i * 0.15}>
                  <div className="relative flex gap-6 pb-12 last:pb-0 sm:gap-8">
                    <div className="z-10 flex h-12 w-12 flex-none items-center justify-center rounded-lg border border-[#ded5c8] bg-white sm:h-16 sm:w-16">
                      <span className="text-xs font-bold text-[#b41429] sm:text-sm">{item.year}</span>
                    </div>
                    <div className="pt-1 sm:pt-4">
                      <h3 className="mb-2 text-lg font-bold text-[#2c2823]">{item.title}</h3>
                      <p className="text-sm leading-7 text-[#645b50]">{item.desc}</p>
                    </div>
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        <section className="page-shell py-20 text-center sm:py-24">
          <FadeIn>
            <h2 className="mb-4 font-display text-3xl font-bold text-[#2c2823] sm:text-4xl">Come Be Part of Our Story</h2>
            <p className="mx-auto mb-8 max-w-lg text-base leading-7 text-[#645b50]">Every visit writes a new chapter. Book your appointment today and experience the Uptown Hair difference.</p>
            <Link href="/book" className="inline-flex min-h-12 items-center gap-3 rounded-lg bg-[#b41429] px-8 py-3 text-base font-semibold text-white transition-colors hover:bg-[#8e1022]">
              <Scissors className="h-5 w-5" aria-hidden="true" /> Book Your Visit
            </Link>
          </FadeIn>
        </section>
      </main>
    </PublicPageChrome>
  );
}