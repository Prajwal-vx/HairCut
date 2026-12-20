"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock3, MapPin, Phone, Scissors, ShieldCheck } from "lucide-react";
import PublicPageChrome from "@/components/layout/PublicPageChrome";
import { FadeIn } from "@/components/motion/FadeIn";
import { LoadingGrid } from "@/components/ui/LoadingGrid";
import { salonBrand, salonHours } from "@/lib/branding";
import { formatCurrency } from "@/lib/utils";
import { salonService } from "@/services/salonService";
import type { Service } from "@/lib/types";

const heroImage = "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1920&q=82";

const servicePromises = [
  { icon: Scissors, title: "A cut that suits you", detail: "Talk through the look, upkeep, and finish before we get started." },
  { icon: ShieldCheck, title: "Care in every detail", detail: "Thoughtful prep, clean tools, and time to get the details right." },
  { icon: Clock3, title: "Book at your pace", detail: "Choose a service and request a time that works for your day." },
];

export default function HomePage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [serviceError, setServiceError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let ignore = false;
    const load = async () => {
      setLoadingServices(true);
      setServiceError(false);
      try {
        const data = await salonService.getServices();
        if (!ignore) setServices(data.services || []);
      } catch {
        if (!ignore) setServiceError(true);
      } finally {
        if (!ignore) setLoadingServices(false);
      }
    };
    void load();
    return () => { ignore = true; };
  }, [retryCount]);

  const popularServices = services.filter((service) => service.popular).slice(0, 3);
  const featuredServices = popularServices.length ? popularServices : services.slice(0, 3);

  return (
    <PublicPageChrome>
      <main id="main-content" className="min-h-screen overflow-hidden bg-[#f7f3ec]">
        <section className="relative overflow-hidden bg-[#f7f3ec] pt-20 sm:pt-24">
          <div className="absolute inset-x-0 top-0 h-[540px] md:hidden">
            <Image src={heroImage} alt="" fill sizes="100vw" quality={80} className="object-cover object-center" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#171513]/90 via-[#171513]/75 to-[#171513]/55" />
          </div>
          <div className="page-shell grid items-center gap-10 pb-12 pt-7 sm:gap-14 sm:pb-16 lg:grid-cols-[.95fr_1.05fr] lg:gap-16 lg:pt-10">
            <div className="relative z-10 max-w-xl py-4 sm:py-8">
              <p className="relative flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[.22em] text-[#d7bf94] md:text-[#8a6b3e]"><span className="h-px w-8 bg-[#c4a36d]" />Uptown Hair · Birtamode</p>
              <h1 className="relative mt-5 font-display text-[clamp(3rem,7vw,5.5rem)] font-medium leading-[.96] tracking-[-.04em] text-[#fffdf9] md:text-[#26201c]">Style,<br />made <span className="italic text-[#d7bf94] md:text-[#822b37]">personal.</span></h1>
              <p className="relative mt-4 max-w-md text-base leading-7 text-[#f0e8df] md:mt-6 md:text-[#72675d]">Good hair is personal. We take time to listen, work with your hair, and shape a look that fits your everyday.</p>
              <div className="mt-5 flex flex-wrap items-center gap-3 md:mt-7">
                <Link href="/book" className="inline-flex min-h-12 items-center gap-2 rounded-md bg-[#822b37] px-6 text-sm font-semibold text-[#fffdf9] transition-colors hover:bg-[#69232e]">Book an appointment <ArrowRight className="arrow-motion h-4 w-4" /></Link>
                <Link href="/services" className="inline-flex min-h-12 items-center rounded-md border border-white/45 px-5 text-sm font-semibold text-[#fffdf9] transition-colors hover:border-white hover:bg-white/10 md:border-[#d1c6b7] md:text-[#26201c] md:hover:border-[#822b37] md:hover:text-[#69232e]">Explore services</Link>
              </div>
              <Link href="/consultation" className="relative mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[#f0e8df] underline decoration-white/40 underline-offset-4 hover:text-white md:mt-5 md:text-[#72675d] md:decoration-[#d1c6b7] md:hover:text-[#69232e]">Not sure what suits you? Take the style consultation <ArrowRight className="arrow-motion h-4 w-4" /></Link>
            </div>
            <div className="relative mx-auto hidden w-full max-w-[620px] md:block lg:justify-self-end">
              <div className="relative aspect-[5/4] overflow-hidden rounded-sm bg-[#e7ded2] sm:aspect-[6/5] lg:aspect-[4/3]">
                <Image src={heroImage} alt="A barber working carefully on a client's haircut" fill priority sizes="(max-width: 1024px) 100vw, 55vw" quality={82} className="object-cover object-center transition-transform duration-700 hover:scale-[1.025]" />
              </div>
              <div className="motion-lift relative mx-4 -mt-8 flex items-start gap-3 border border-[#ded5c8] bg-[#fffdf8] p-4 shadow-[0_10px_28px_rgba(36,33,30,.08)] sm:absolute sm:bottom-6 sm:left-0 sm:mx-0 sm:max-w-[340px] sm:translate-x-[-1.5rem] sm:p-5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#8a6b3e]" />
                <div><p className="text-sm font-semibold text-[#24211e]">Find us in Birtamode</p><p className="mt-1 text-xs leading-5 text-[#645b50]">Ratan Complex, Bhadrapur Bus Stand</p><a href={salonBrand.mapUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex min-h-8 items-center gap-1 text-xs font-semibold text-[#8e1c2c] hover:underline">Get directions <ArrowRight className="h-3 w-3" /></a></div>
              </div>
            </div>
          </div>
          <div className="border-y border-[#ded5c8] bg-[#eee7dc]">
            <div className="page-shell grid gap-0 sm:grid-cols-3">
              {servicePromises.map(({ icon: Icon, title, detail }, index) => <FadeIn key={title} delay={index * 0.06} className={`flex items-start gap-3 py-5 sm:px-5 sm:py-6 ${index > 0 ? "border-t border-[#e1d7ca] sm:border-l sm:border-t-0" : "sm:pl-0"}`}><Icon className="mt-0.5 h-5 w-5 shrink-0 text-[#8a6b3e] transition-transform duration-200 hover:-rotate-6" strokeWidth={1.7} /><div><p className="text-sm font-semibold text-[#26201c]">{title}</p><p className="mt-1 text-sm leading-6 text-[#72675d]">{detail}</p></div></FadeIn>)}
            </div>
          </div>
        </section>

        <section className="page-shell py-20 sm:py-24" aria-labelledby="services-heading">
          <FadeIn className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div className="max-w-xl"><p className="text-[11px] font-semibold uppercase tracking-[.22em] text-[#8a6b3e]">The menu</p><h2 id="services-heading" className="mt-3 font-display text-3xl font-medium tracking-tight text-[#26201c] sm:text-4xl">Find your service</h2><p className="mt-3 text-sm leading-6 text-[#72675d]">From a clean-up to a complete change, there’s time to talk through what works for you.</p></div>
            <Link href="/services" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#69232e] hover:underline">View the full menu <ArrowRight className="h-4 w-4" /></Link>
          </FadeIn>
          <FadeIn className="mt-9" delay={0.08}>
            {loadingServices ? <LoadingGrid count={3} label="Loading services" /> : serviceError ? <div role="alert" className="rounded-lg border border-[#ded5c8] bg-[#fffdf8] px-6 py-8"><h3 className="font-semibold text-[#24211e]">Services are temporarily unavailable</h3><p className="mt-2 text-sm text-[#645b50]">Try again, or call us and we’ll be happy to help.</p><div className="mt-4 flex flex-wrap gap-3"><button type="button" onClick={() => setRetryCount((count) => count + 1)} className="min-h-11 rounded-md bg-[#a82436] px-5 text-sm font-semibold text-white">Try again</button><a href={`tel:${salonBrand.phone}`} className="inline-flex min-h-11 items-center gap-2 px-3 text-sm font-semibold text-[#8e1c2c]"><Phone className="h-4 w-4" />{salonBrand.phoneDisplay}</a></div></div> : featuredServices.length === 0 ? <div className="rounded-lg border border-[#ded5c8] bg-[#fffdf8] p-8 text-sm text-[#645b50]">Our service menu is being updated. Call us for current availability and pricing.</div> : <div className="grid gap-4 md:grid-cols-3">{featuredServices.map((service) => <Link key={service.id} href={`/book?service=${service.id}`} className="group overflow-hidden rounded-lg border border-[#ded5c8] bg-[#fffdf8] transition duration-200 hover:-translate-y-0.5 hover:border-[#c8b6a6] hover:shadow-[0_12px_30px_rgba(61,46,32,.08)]"><div className="relative aspect-[16/10] overflow-hidden"><Image src={service.image} alt={service.name} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" /></div><div className="p-5"><div className="flex items-start justify-between gap-3"><h3 className="font-display text-xl font-medium text-[#24211e]">{service.name}</h3><span className="whitespace-nowrap text-sm font-semibold text-[#8e1c2c]">{formatCurrency(service.price)}</span></div><p className="mt-2 min-h-12 text-sm leading-6 text-[#645b50]">{service.description}</p><div className="mt-4 flex items-center justify-between border-t border-[#ece5db] pt-3 text-xs text-[#645b50]"><span className="inline-flex items-center gap-1.5"><Clock3 className="h-3.5 w-3.5" />{service.durationMinutes} minutes</span><span className="inline-flex items-center gap-1 font-semibold text-[#8e1c2c]">Choose service <ArrowRight className="h-3.5 w-3.5" /></span></div></div></Link>)}</div>}
          </FadeIn>
        </section>

        <section className="border-y border-[#ded5c8] bg-[#eee7dc] py-16 sm:py-20">
          <div className="page-shell grid gap-10 lg:grid-cols-[1fr_.8fr] lg:items-center">
            <FadeIn><div><p className="text-xs font-semibold uppercase tracking-[.18em] text-[#822b37]">A little about us</p><h2 className="mt-3 max-w-lg font-display text-3xl font-medium leading-tight text-[#26201c] sm:text-4xl">Good style starts with listening.</h2><p className="mt-4 max-w-xl text-sm leading-7 text-[#72675d]">Bring a reference photo, describe your routine, or tell us what you’d like to change. We’ll talk through the options together before the first cut.</p><Link href="/about" className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#69232e] hover:underline">Meet the salon <ArrowRight className="h-4 w-4" /></Link></div></FadeIn>
            <FadeIn delay={0.1}><div className="rounded-lg border border-[#ded5c8] bg-[#fffdf8] p-6 transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(36,33,30,.09)] sm:p-8"><h3 className="font-display text-2xl font-medium text-[#24211e]">Plan your visit</h3><div className="mt-5 space-y-4 text-sm text-[#645b50]"><p className="flex items-start gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#a82436]" /><span>Ratan Complex, Bhadrapur Bus Stand,<br />Birtamode, Jhapa, Nepal</span></p><div className="flex items-start gap-3"><Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-[#a82436]" /><div className="space-y-1">{salonHours.map((item) => <p key={item.days}><span className="font-medium text-[#24211e]">{item.days}:</span> {item.hours}</p>)}</div></div><p className="pl-7 text-xs">Hours may change on special occasions.</p></div><div className="mt-6 flex flex-wrap gap-3 border-t border-[#ece5db] pt-5"><a href={salonBrand.mapUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[#24211e] px-4 text-sm font-semibold text-white hover:bg-[#3b352f]">Get directions <ArrowRight className="h-4 w-4" /></a><a href={`tel:${salonBrand.phone}`} className="inline-flex min-h-11 items-center gap-2 px-3 text-sm font-semibold text-[#8e1c2c]"><Phone className="h-4 w-4" />Call the salon</a></div></div></FadeIn>
          </div>
        </section>

        <section className="dark-panel bg-[#26201c] py-14 text-center text-[#fffdf9] sm:py-16"><FadeIn className="page-shell"><p className="text-xs font-semibold uppercase tracking-[.18em] text-[#d8b67d]">Whenever you’re ready</p><h2 className="mt-3 font-display text-3xl font-medium sm:text-4xl">Make time for yourself.</h2><p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[#d2c8bd]">Choose a service and a time that works for you. We’ll take it from there.</p><Link href="/book" className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-md bg-[#822b37] px-6 text-sm font-semibold text-[#fffdf9] transition-colors hover:bg-[#69232e]">Book an appointment <ArrowRight className="h-4 w-4" /></Link><p className="mt-4 text-xs text-[#d2c8bd]">Questions? <Link href="/contact" className="underline underline-offset-4 hover:text-white">Contact the salon</Link></p></FadeIn></section>
      </main>
    </PublicPageChrome>
  );
}
