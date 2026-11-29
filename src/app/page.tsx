"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock3, MapPin, Scissors, ShieldCheck, Sparkles, Star } from "lucide-react";
import PublicPageChrome from "@/components/layout/PublicPageChrome";
import { FadeIn } from "@/components/motion/FadeIn";
import { LoadingGrid } from "@/components/ui/LoadingGrid";
import { salonBrand } from "@/lib/branding";
import { formatCurrency } from "@/lib/utils";
import { salonService } from "@/services/salonService";
import type { Service } from "@/lib/types";

const heroImage =
  "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1920&q=82";

const promises = [
  {
    icon: Scissors,
    title: "Precision cuts",
    detail: "Clean fades, thoughtful detailing, and styles that suit you.",
  },
  {
    icon: ShieldCheck,
    title: "Clean & hygienic",
    detail: "Fresh tools and careful preparation for every visit.",
  },
  {
    icon: Sparkles,
    title: "Made for everyone",
    detail: "A welcoming salon experience, whatever your hair goals.",
  },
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
    return () => {
      ignore = true;
    };
  }, [retryCount]);

  const featuredServices = services.filter((service) => service.popular).slice(0, 6);
  const visibleServices = featuredServices.length > 0 ? featuredServices : services.slice(0, 6);

  return (
    <PublicPageChrome>

      <main id="main-content" className="min-h-screen overflow-hidden">
        {/* Hero */}
        <section className="dark-panel relative isolate min-h-[640px] overflow-hidden bg-[#141312] pt-28 sm:pt-36">
          <Image
            src={heroImage}
            alt="Stylist working in a salon"
            fill
            preload
            sizes="100vw"
            quality={82}
            className="-z-20 object-cover object-[62%_center] opacity-60"
          />
          <div className="absolute inset-0 -z-10 bg-[#0d0c0b]/70" />

          <div className="page-shell pb-24 pt-10 sm:pb-28">
            <FadeIn>
              <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.22em] text-[#ff5263]">
                <span className="h-px w-8 bg-[#d7192d]" aria-hidden="true" />
                Look good. Feel confident.
              </p>
              <h1 className="mt-6 max-w-4xl font-display text-[clamp(2.8rem,7vw,5.5rem)] font-bold uppercase leading-[0.95] tracking-[-0.04em] text-white">
                More than a cut.
                <br />
                It&apos;s a lifestyle.
              </h1>
              <p className="mt-7 max-w-xl text-base leading-7 text-[#d0c5b9]">
                Precision cuts, clean fades, and considered colour — crafted by stylists who care about the details.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/book"
                  className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#d7192d] px-7 text-sm font-semibold text-white transition-colors hover:bg-[#a30e21]"
                >
                  Book an appointment <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/services"
                  className="inline-flex min-h-12 items-center rounded-lg border border-white/40 px-7 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-white/5"
                >
                  View services
                </Link>
                <Link
                  href="/explore"
                  className="inline-flex min-h-11 items-center text-sm font-semibold text-[#ff5263] underline-offset-4 transition-colors hover:underline"
                >
                  Take the visual tour
                </Link>
              </div>

              <div className="mt-12 flex flex-wrap items-center gap-x-12 gap-y-6">
                <div>
                  <p className="font-display text-4xl font-bold leading-none text-white sm:text-5xl">2,000+</p>
                  <p className="mt-2 text-[11px] uppercase tracking-[0.18em] text-[#b7aa9c]">Happy clients</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex text-[#ff5263]" aria-label="5 out of 5 stars">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                  <p className="text-sm text-[#d0c5b9]">Loved by our regulars</p>
                </div>
              </div>
            </FadeIn>
          </div>

          <div className="dark-panel border-t border-white/10 bg-[#0d0c0b]/60">
            <div className="page-shell grid gap-8 py-12 sm:grid-cols-3">
              {promises.map(({ icon: Icon, title, detail }) => (
                <div key={title} className="flex items-start gap-4">
                  <Icon className="mt-0.5 h-6 w-6 shrink-0 text-[#ff5263]" strokeWidth={1.7} aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-white">{title}</p>
                    <p className="mt-1 text-sm leading-6 text-[#b7aa9c]">{detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Services */}
        <section id="services" className="bg-[#0d0c0b] py-20 sm:py-24">
          <div className="page-shell">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#ff5263]">Our services</p>
              <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">Services we offer</h2>
              <p className="mt-4 text-sm leading-7 text-[#b7aa9c]">
                Clear pricing, honest recommendations, and a service for every hair goal.
              </p>
            </div>

            <div className="mt-12">
              {loadingServices ? (
                <LoadingGrid count={6} label="Loading popular services" />
              ) : serviceError ? (
                <div role="alert" className="rounded-lg border border-[#ded5c8] bg-[#fffdf8] px-6 py-10 text-center">
                  <h3 className="text-lg font-semibold text-white">Services are temporarily unavailable</h3>
                  <p className="mt-2 text-sm text-[#d0c5b9]">Please try again. You can still call the salon to book.</p>
                  <div className="mt-5 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setRetryCount((count) => count + 1)}
                      className="min-h-11 rounded-lg bg-[#d7192d] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#a30e21]"
                    >
                      Try again
                    </button>
                    <a
                      href={`tel:${salonBrand.phone}`}
                      className="inline-flex min-h-11 items-center rounded-lg border border-[#51483e] px-5 py-2.5 text-sm font-semibold text-[#d0c5b9] hover:border-[#d7192d]"
                    >
                      Call {salonBrand.phoneDisplay}
                    </a>
                  </div>
                </div>
              ) : visibleServices.length === 0 ? (
                <div className="rounded-lg border border-[#ded5c8] bg-white px-6 py-12 text-center">
                  <p className="text-lg font-semibold text-white">No services are listed right now.</p>
                  <p className="mt-2 text-sm text-[#b7aa9c]">Please check back soon or contact the salon.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {visibleServices.map((service) => (
                    <Link
                      key={service.id}
                      href={`/book?service=${service.id}`}
                      className="group glass-card flex h-full flex-col overflow-hidden rounded-lg"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden">
                        <Image
                          src={service.image}
                          alt={service.name}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="font-semibold text-white">{service.name}</h3>
                        <p className="mt-2 flex-1 text-sm leading-6 text-[#b7aa9c]">{service.description}</p>
                        <div className="mt-5 flex items-center justify-between border-t border-[#ded5c8] pt-4">
                          <div>
                            <p className="text-lg font-bold text-[#ff5263]">{formatCurrency(service.price)}</p>
                            <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-[#b7aa9c]">
                              <Clock3 className="h-3 w-3" aria-hidden="true" /> {service.durationMinutes} min
                            </p>
                          </div>
                          <span className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-white">
                            Book <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-10 text-center">
              <Link
                href="/services"
                className="inline-flex min-h-12 items-center rounded-lg border border-[#51483e] px-8 text-sm font-semibold text-white transition-colors hover:border-[#d7192d]"
              >
                View all services &amp; pricing
              </Link>
            </div>
          </div>
        </section>

        {/* About */}
        <section className="border-y border-[#2e2b26] bg-[#141312] py-20 sm:py-24">
          <div className="page-shell grid items-center gap-12 lg:grid-cols-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#ff5263]">About us</p>
              <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
                Precision. Style. Confidence.
              </h2>
              <p className="mt-5 max-w-xl text-base leading-7 text-[#b7aa9c]">
                At {salonBrand.name}, a great haircut is more than a service — it&apos;s an experience.
                Our stylists combine skill, care, and attention to detail so you leave looking and feeling your best.
              </p>
              <div className="mt-9 grid grid-cols-2 gap-y-7 border-y border-[#ded5c8] py-7 sm:grid-cols-4">
                {[
                  { value: "3+", label: "Years in Birtamode" },
                  { value: "2,000+", label: "Happy clients" },
                  { value: "4", label: "Expert stylists" },
                  { value: "15+", label: "Services" },
                ].map((stat) => (
                  <div key={stat.label}>
                    <p className="font-display text-3xl font-bold text-[#ff5263]">{stat.value}</p>
                    <p className="mt-1 text-xs uppercase tracking-[0.1em] text-[#b7aa9c]">{stat.label}</p>
                  </div>
                ))}
              </div>
              <Link
                href="/about"
                className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-lg border border-[#d7192d] px-7 text-sm font-semibold text-[#ff5263] transition-colors hover:bg-[#d7192d]/10"
              >
                More about us <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="rounded-lg border border-[#ded5c8] bg-white p-6 sm:p-8">
              <h3 className="font-display text-2xl font-bold text-white sm:text-3xl">
                Legends are made in the chair.
              </h3>
              <p className="mt-4 text-sm leading-7 text-[#b7aa9c]">
                Bring us your idea, your inspiration photo, or just a vague feeling. We&apos;ll talk through what works
                for your hair, your routine, and the look you want to leave with.
              </p>
              <div className="mt-8 space-y-4 text-sm text-[#d0c5b9]">
                <p className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#ff5263]" aria-hidden="true" />
                  Ratan Complex, Bhadrapur Bus Stand, Birtamode
                </p>
                <p className="flex items-start gap-3">
                  <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-[#ff5263]" aria-hidden="true" />
                  Open daily with extended weekend hours
                </p>
              </div>
              <Link
                href="/contact"
                className="mt-8 inline-flex min-h-11 items-center text-sm font-semibold text-[#ff5263] hover:underline"
              >
                Get directions or contact us <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="bg-[#0d0c0b] py-16 text-center">
          <div className="page-shell">
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">Ready for your next look?</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-[#b7aa9c]">
              Choose a service, pick a time, and we&apos;ll take care of the rest.
            </p>
            <Link
              href="/book"
              className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#d7192d] px-7 text-sm font-semibold text-white transition-colors hover:bg-[#a30e21]"
            >
              Book an appointment <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

    </PublicPageChrome>
  );
}
