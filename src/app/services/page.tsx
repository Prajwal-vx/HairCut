"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { Clock, Scissors, Search } from "lucide-react";
import PublicPageChrome from "@/components/layout/PublicPageChrome";
import { FadeIn } from "@/components/motion/FadeIn";
import { formatCurrency } from "@/lib/utils";
import { blurPlaceholder } from "@/lib/images";
import { salonService } from "@/services/salonService";
import type { Service, ServiceCategory } from "@/lib/types";
import { LoadingGrid } from "@/components/ui/LoadingGrid";
import { PageHeader } from "@/components/ui/PageHeader";

const categories: (ServiceCategory | "All")[] = ["All", "Short Cuts", "Long Cuts", "Color", "Styling", "Beard Trim", "Treatments"];

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [activeCategory, setActiveCategory] = useState<ServiceCategory | "All">("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const loadServices = async () => {
      setLoading(true);
      setLoadError(false);
      try {
        const d = await salonService.getServices();
        if (!cancelled) setServices(d.services || []);
      } catch {
        if (!cancelled) setLoadError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void loadServices();

    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  const filtered = services.filter((s) => {
    const matchCat = activeCategory === "All" || s.category === activeCategory;
    const matchSearch = !search || s.name.toLowerCase().includes(search.toLowerCase()) || s.category.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <PublicPageChrome>
      <main className="min-h-screen pb-24 lg:pb-0">
        <PageHeader
          eyebrow="What We Offer"
          title="Services & Pricing"
          description="Explore our complete menu with clear durations and transparent pricing before you book."
        />

        <section id="pricing" className="page-shell scroll-mt-24 pb-20 pt-14 sm:pb-24 sm:pt-16">
          {/* Search + Filter */}
          <FadeIn>
            <div className="flex flex-col sm:flex-row gap-4 mb-10">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#78716c]" />
                <label className="sr-only" htmlFor="service-search">Search services by name or category</label>
                <input
                  id="service-search"
                  type="text"
                  placeholder="Search services..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full min-h-11 rounded-lg border border-[#ded5c8] bg-white py-3 pl-10 pr-4 text-sm text-[#2c2823] placeholder:text-[#645b50] transition-colors focus:outline-none focus:border-[#b41429]"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3 mb-12">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`flex min-h-11 items-center px-4 py-2 rounded-full text-sm font-medium border transition-all duration-200 ${
                    activeCategory === cat
                      ? "border-[#b41429] bg-[#b41429] text-white"
                      : "border-[#ded5c8] text-[#645b50] hover:border-[#b41429] hover:text-[#b41429]"
                  }`}
                  aria-pressed={activeCategory === cat}
                >
                  {cat}
                </button>
              ))}
            </div>
          </FadeIn>

          {loading ? (
            <LoadingGrid count={6} label="Loading salon services" />
          ) : loadError ? (
            <div role="alert" className="rounded-lg border border-[#ded5c8] bg-white px-6 py-10 text-center">
              <h2 className="text-lg font-semibold text-[#2c2823]">Services are temporarily unavailable</h2>
              <p className="mt-2 text-sm text-[#645b50]">Please try again. Your booking details have not been changed.</p>
              <button type="button" onClick={() => setRetryCount((count) => count + 1)} className="mt-5 min-h-11 rounded-lg bg-[#b41429] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8e1022]">Try again</button>
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map((service, i) => (
                  <motion.div key={service.id} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ delay: i * 0.06 }}>
                    <div className="group flex h-full flex-col overflow-hidden rounded-lg border border-[#ded5c8] bg-white">
                      <div className="relative aspect-[4/3] overflow-hidden sm:aspect-auto sm:h-48">
                        <Image fill sizes="(max-width: 768px) 100vw, 33vw" src={service.image} alt={service.name} {...blurPlaceholder} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                        {service.popular && (
                          <span className="absolute left-3 top-3 rounded-full bg-[#b41429] px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-white">Popular</span>
                        )}
                        <span className="absolute right-3 top-3 rounded-full border border-[#ded5c8] bg-white px-2.5 py-1 text-xs text-[#b41429]">{service.category}</span>
                      </div>
                      <div className="flex flex-1 flex-col p-5 sm:p-6">
                        <h3 className="mb-2 text-base font-semibold text-[#2c2823]">{service.name}</h3>
                        <p className="flex-1 text-sm leading-6 text-[#645b50]">{service.description}</p>
                        <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#ded5c8] pt-4">
                          <div>
                            <p className="text-lg font-bold text-[#b41429]">{formatCurrency(service.price)}</p>
                            <div className="mt-0.5 flex items-center gap-1 text-xs text-[#645b50]">
                              <Clock className="h-3 w-3" aria-hidden="true" /> {service.durationMinutes} min
                            </div>
                          </div>
                          <Link href={`/book?service=${service.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#b41429] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#8e1022]">
                            Book <Scissors className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </AnimatePresence>
          )}

          {!loading && !loadError && filtered.length === 0 && (
            <div className="py-20 text-center">
              <p className="text-lg text-[#2c2823]">No services found{search ? ` for “${search}”` : ` in ${activeCategory}`}.</p>
              <p className="mt-2 text-sm text-[#645b50]">Try another search or show all categories.</p>
              <button type="button" onClick={() => { setSearch(""); setActiveCategory("All"); }} className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-[#b41429] hover:underline">Clear filters</button>
            </div>
          )}
          {/* Kept in the DOM so result-count changes are announced, including zero. */}
          {!loading && !loadError && (
            <p className="sr-only" role="status" aria-live="polite">
              Showing {filtered.length} {filtered.length === 1 ? "service" : "services"}.
            </p>
          )}
        </section>
      </main>
    </PublicPageChrome>
  );
}
