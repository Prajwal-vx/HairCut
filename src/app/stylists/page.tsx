"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Star, Scissors, Award, AlertCircle } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import MobileBookBar from "@/components/layout/MobileBookBar";
import { FadeIn } from "@/components/motion/FadeIn";
import { salonService } from "@/services/salonService";
import type { Stylist } from "@/lib/types";

export default function StylistsPage() {
  const [stylists, setStylists] = useState<Stylist[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    salonService
      .getStylists()
      .then((d) => {
        if (!cancelled) {
          setStylists(d.stylists || []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError(true);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  return (
    <>
      <Navbar />
      <MobileBookBar />
      <main className="min-h-screen pb-24 lg:pb-0">
        <section className="relative pt-32 pb-20 px-4">
          <div className="absolute inset-0 bg-gradient-to-b from-[#1a1816] to-[#0d0c0b]" />
          <div className="relative z-10 max-w-4xl mx-auto text-center">
            <FadeIn>
              <span className="text-[#c5a880] text-xs font-semibold tracking-[0.25em] uppercase">The Artists</span>
              <h1 className="text-5xl sm:text-6xl font-bold text-white mt-4 mb-6" style={{ fontFamily: "var(--font-display)" }}>Meet Our Stylists</h1>
              <p className="text-[#b7aa9c] text-lg max-w-xl mx-auto">Each member of our team is a specialist in their craft, dedicated to your best look every visit.</p>
            </FadeIn>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 pb-24">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[...Array(4)].map((_, i) => <div key={i} className="glass-card rounded-3xl h-96 animate-pulse" />)}
            </div>
          ) : error ? (
            <div role="alert" className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-2xl border border-[#6b493b] bg-[#211713] px-6 py-10 text-center">
              <AlertCircle className="h-8 w-8 text-[#c86d51]" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-white">We couldn&apos;t load the team</h2>
              <p className="text-sm text-[#d0c5b9]">Please try again in a moment.</p>
              <button type="button" onClick={() => { setError(false); setLoading(true); setReloadKey((key) => key + 1); }} className="min-h-11 rounded-lg bg-[#c5a880] px-5 py-2.5 text-sm font-semibold text-[#141312] hover:bg-[#dfc8a8]">Try again</button>
            </div>
          ) : stylists.length === 0 ? (
            <p role="status" className="py-16 text-center text-[#b7aa9c]">Our team details are being updated. Please check back soon.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {stylists.map((stylist, i) => (
                <FadeIn key={stylist.id} delay={i * 0.1}>
                  <div className="group glass-card glass-card-hover rounded-3xl overflow-hidden text-center">
                    <div className="relative h-72 overflow-hidden">
                      <Image fill sizes="(max-width: 768px) 100vw, 25vw" src={stylist.photoUrl} alt={stylist.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0d0c0b]/80 via-transparent to-transparent" />
                      <div className="absolute bottom-4 left-4 right-4">
                        <p className="text-white font-bold text-lg" style={{ fontFamily: "var(--font-display)" }}>{stylist.name}</p>
                        <p className="text-[#c5a880] text-xs">{stylist.specialty}</p>
                      </div>
                    </div>
                    <div className="p-5">
                      <div className="mb-3 flex items-center justify-center gap-2" aria-label={`Rated ${stylist.rating} out of 5`}>
                        <div className="flex gap-0.5" aria-hidden="true">
                          {[...Array(5)].map((_, j) => (
                            <Star key={j} className={`w-3.5 h-3.5 ${j < Math.round(stylist.rating) ? "fill-[#c5a880] text-[#c5a880]" : "text-[#2e2b26]"}`} />
                          ))}
                        </div>
                        <span className="text-[#c5a880] text-xs font-semibold">{stylist.rating}</span>
                      </div>
                      <p className="text-[#b7aa9c] text-sm leading-relaxed mb-4">{stylist.bio}</p>
                      <div className="flex items-center justify-center gap-2 text-xs text-[#b7aa9c] mb-5">
                        <Award className="w-3.5 h-3.5 text-[#c5a880]" aria-hidden="true" />
                        {stylist.experienceYears} years experience
                      </div>
                      <Link href={`/book?stylist=${stylist.id}`} className="flex min-h-11 items-center justify-center gap-2 w-full bg-[#c5a880] hover:bg-[#d4b898] text-[#141312] py-2.5 rounded-xl font-semibold text-sm transition-colors">
                        <Scissors className="w-4 h-4" aria-hidden="true" /> Book with {stylist.name.split(" ")[0]}
                      </Link>
                    </div>
                  </div>
                </FadeIn>
              ))}
            </div>
          )}

          <FadeIn className="mt-16 glass-card rounded-3xl p-8 text-center">
            <h2 className="text-2xl font-bold text-white mb-3" style={{ fontFamily: "var(--font-display)" }}>Not Sure Who to Pick?</h2>
            <p className="text-[#b7aa9c] text-sm mb-5 max-w-md mx-auto">Choose &quot;Any Available Master Barber&quot; during booking and we will match you with the best available stylist for your chosen service.</p>
            <Link href="/book" className="inline-flex min-h-11 items-center gap-2 bg-[#c5a880] text-[#141312] px-6 py-3 rounded-xl font-semibold text-sm hover:bg-[#d4b898] transition-colors">
              <Scissors className="w-4 h-4" aria-hidden="true" /> Book with Any Available Stylist
            </Link>
          </FadeIn>
        </section>
      </main>
      <Footer />
    </>
  );
}
