"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle } from "lucide-react";
import Image from "next/image";
import PublicPageChrome from "@/components/layout/PublicPageChrome";
import { FadeIn } from "@/components/motion/FadeIn";
import { useAuth } from "@/context/AuthContext";
import { blurPlaceholder } from "@/lib/images";
import type { GalleryPhoto, GalleryCategory } from "@/lib/types";
import { LoadingGrid } from "@/components/ui/LoadingGrid";
import { PhotoLightbox } from "@/components/ui/PhotoLightbox";
import { PageHeader } from "@/components/ui/PageHeader";

const categories: (GalleryCategory | "all")[] = ["all", "Haircut", "Color", "Before-After", "Salon Event"];

export default function GalleryPage() {
  const { user } = useAuth();
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [activeCategory, setActiveCategory] = useState<GalleryCategory | "all">("all");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  const handleCategoryChange = (cat: GalleryCategory | "all") => {
    setActiveCategory(cat);
    setLightboxIndex(null);
    setError(false);
    setLoading(true);
  };

  useEffect(() => {
    let cancelled = false;
    const url = activeCategory === "all" ? "/api/gallery" : `/api/gallery?category=${encodeURIComponent(activeCategory)}`;
    fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error("Failed to load gallery");
        return r.json();
      })
      .then((d) => {
        if (!cancelled) {
          setPhotos(d.photos || []);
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
  }, [activeCategory, reloadKey]);

  return (
    <PublicPageChrome>
      <main className="min-h-screen pb-24 lg:pb-0">
        <PageHeader
          eyebrow="Lookbook"
          title="Gallery & Transformations"
          description="Browse real haircut, colour, and styling inspiration from Uptown Hair Birtamode."
        />

        <section className="page-shell pb-20 pt-14 sm:pb-24 sm:pt-16">
          <FadeIn>
            <p className="mb-5 text-center text-xs leading-6 text-[#645b50]">
              Tap any photo to open it full size. Use the arrow keys or the on-screen buttons to browse, and press Esc to close.
            </p>
            <div className="flex flex-wrap justify-center gap-3 mb-10" role="group" aria-label="Filter photos by category">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={activeCategory === cat}
                  onClick={() => handleCategoryChange(cat)}
                  className={`inline-flex min-h-11 items-center rounded-full border px-5 py-2 text-sm font-medium transition-colors ${activeCategory === cat ? "border-[#b41429] bg-[#b41429] text-white" : "border-[#ded5c8] text-[#645b50] hover:border-[#b41429] hover:text-[#b41429]"}`}
                >
                  {cat === "all" ? "All Photos" : cat}
                </button>
              ))}
            </div>
            {(user?.role === "OWNER" || user?.role === "ADMIN") && (
              <div className="text-center mb-6">
                <Link href="/admin" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#ded5c8] px-5 py-2 text-xs font-semibold text-[#b41429] transition-colors hover:border-[#b41429]">
                  Manage gallery photos →
                </Link>
              </div>
            )}
          </FadeIn>

          {loading ? (
            <LoadingGrid count={8} columns="gallery" label="Loading gallery photos" />
          ) : error ? (
            <div role="alert" className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-lg border border-[#ded5c8] bg-white p-8 text-center">
              <AlertCircle className="h-8 w-8 text-[#b41429]" aria-hidden="true" />
              <p className="text-[#2c2823]">We couldn&apos;t load the gallery right now.</p>
              <button
                type="button"
                onClick={() => {
                  setError(false);
                  setLoading(true);
                  setReloadKey((k) => k + 1);
                }}
                className="min-h-11 rounded-lg bg-[#b41429] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8e1022]"
              >
                Try again
              </button>
            </div>
          ) : photos.length === 0 ? (
            <p role="status" className="py-16 text-center text-[#645b50]">No photos in this category yet. Please check back soon.</p>
          ) : (
            <AnimatePresence mode="popLayout">
              <motion.div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 auto-rows-[140px] sm:auto-rows-[170px]">
                {photos.map((photo, i) => (
                  <motion.button
                    key={photo.id}
                    type="button"
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => setLightboxIndex(i)}
                    aria-label={`View photo: ${photo.caption}`}
                    className={`dark-panel group relative overflow-hidden rounded-lg border border-[#ded5c8] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b41429] ${i % 7 === 0 ? "row-span-2 sm:col-span-2" : i % 5 === 0 ? "row-span-2" : "row-span-2 sm:row-span-1"}`}
                  >
                    <Image src={photo.imageUrl} alt={photo.caption} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" {...blurPlaceholder} className="object-cover transition-transform duration-500 group-hover:scale-105" />
                    <span className="gallery-caption absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" aria-hidden="true" />
                    <span className="gallery-caption absolute bottom-0 left-0 right-0 block p-4" aria-hidden="true">
                      <span className="rounded-full border border-[#d7192d]/30 bg-[#d7192d]/20 px-2 py-0.5 text-xs text-[#ff5263]">{photo.category}</span>
                      <span className="mt-2 block text-xs leading-tight text-white">{photo.caption}</span>
                    </span>
                    <span className="gallery-caption absolute right-3 top-3" aria-hidden="true">
                      <span className="flex items-center rounded-full bg-[#141312]/80 px-2 py-1 text-[10px] text-[#ff5263]">
                        {photo.likesCount} likes
                      </span>
                    </span>
                  </motion.button>
                ))}
              </motion.div>
            </AnimatePresence>
          )}
        </section>
      </main>

      <PhotoLightbox
        photos={photos}
        activeIndex={lightboxIndex}
        onIndexChange={setLightboxIndex}
        onClose={closeLightbox}
      />
    </PublicPageChrome>
  );
}
