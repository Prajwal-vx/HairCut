"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Star, Scissors, Award, AlertCircle } from "lucide-react";
import PublicPageChrome from "@/components/layout/PublicPageChrome";
import { FadeIn } from "@/components/motion/FadeIn";
import { blurPlaceholder } from "@/lib/images";
import { salonService } from "@/services/salonService";
import type { Stylist } from "@/lib/types";
import { LoadingGrid } from "@/components/ui/LoadingGrid";
import { PageHeader } from "@/components/ui/PageHeader";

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
    <PublicPageChrome>
      <main className="min-h-screen pb-24 lg:pb-0">
        <PageHeader
          eyebrow="The Artists"
          title="Meet Our Stylists"
          description="Our team specializes in modern cuts, textures, colour, grooming, and thoughtful consultations."
        />

        <section className="page-shell pb-20 pt-14 sm:pb-24 sm:pt-16">
          {loading ? (
            <LoadingGrid count={4} columns="stylist" label="Loading salon stylists" />
          ) : error ? (
            <div role="alert" className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-lg border border-[#ded5c8] bg-white px-6 py-10 text-center">
              <AlertCircle className="h-8 w-8 text-[#b41429]" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-[#2c2823]">We couldn&apos;t load the team</h2>
              <p className="text-sm text-[#645b50]">Please try again in a moment.</p>
              <button type="button" onClick={() => { setError(false); setLoading(true); setReloadKey((key) => key + 1); }} className="min-h-11 rounded-lg bg-[#b41429] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8e1022]">Try again</button>
            </div>
          ) : stylists.length === 0 ? (
            <p role="status" className="py-16 text-center text-[#645b50]">Our team details are being updated. Please check back soon.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {stylists.map((stylist, i) => (
                <FadeIn key={stylist.id} delay={i * 0.1}>
                  <div className="group flex h-full flex-col overflow-hidden rounded-lg border border-[#ded5c8] bg-white text-center">
                    <div className="relative aspect-[3/4] overflow-hidden sm:aspect-auto sm:h-72">
                      <Image fill sizes="(max-width: 768px) 100vw, 25vw" src={stylist.photoUrl} alt={stylist.name} {...blurPlaceholder} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                      <div className="image-scrim absolute inset-x-0 bottom-0 px-4 pb-4 pt-12 text-left">
                        <p className="text-white font-bold text-lg font-display">{stylist.name}</p>
                        <p className="text-[#ff5263] text-xs">{stylist.specialty}</p>
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <div className="mb-3 flex items-center justify-center gap-2" aria-label={`Rated ${stylist.rating} out of 5`}>
                        <div className="flex gap-0.5" aria-hidden="true">
                          {[...Array(5)].map((_, j) => (
                            <Star key={j} className={`h-3.5 w-3.5 ${j < Math.round(stylist.rating) ? "fill-[#d7192d] text-[#ff5263]" : "text-[#ded5c8]"}`} />
                          ))}
                        </div>
                        <span className="text-xs font-semibold text-[#b41429]">{stylist.rating}</span>
                      </div>
                      <p className="mb-4 flex-1 text-sm leading-6 text-[#645b50]">{stylist.bio}</p>
                      <div className="mb-5 flex items-center justify-center gap-2 text-xs text-[#645b50]">
                        <Award className="h-3.5 w-3.5 text-[#b41429]" aria-hidden="true" />
                        {stylist.experienceYears} years experience
                      </div>
                      <Link href={`/book?stylist=${stylist.id}`} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#b41429] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#8e1022]">
                        <Scissors className="h-4 w-4" aria-hidden="true" /> Book with {stylist.name.split(" ")[0]}
                      </Link>
                    </div>
                  </div>
                </FadeIn>
              ))}
            </div>
          )}

          <FadeIn className="mt-16 rounded-lg border border-[#ded5c8] bg-white p-8 text-center">
            <h2 className="mb-3 font-display text-2xl font-bold text-[#2c2823]">Not Sure Who to Pick?</h2>
            <p className="mx-auto mb-5 max-w-md text-sm leading-6 text-[#645b50]">Choose &quot;Any Available Stylist&quot; during booking and we will match you with the best available stylist for your chosen service.</p>
            <Link href="/book" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#b41429] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#8e1022]">
              <Scissors className="h-4 w-4" aria-hidden="true" /> Book with Any Available Stylist
            </Link>
          </FadeIn>
        </section>
      </main>
    </PublicPageChrome>
  );
}
