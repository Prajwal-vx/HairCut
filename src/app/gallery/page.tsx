"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { X, Heart, AlertCircle } from "lucide-react";
import Image from "next/image";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import MobileBookBar from "@/components/layout/MobileBookBar";
import { FadeIn } from "@/components/motion/FadeIn";
import { useAuth } from "@/context/AuthContext";
import type { GalleryPhoto, GalleryCategory } from "@/lib/types";

const categories: (GalleryCategory | "all")[] = ["all", "Haircut", "Color", "Before-After", "Salon Event"];

export default function GalleryPage() {
  const { user } = useAuth();
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [activeCategory, setActiveCategory] = useState<GalleryCategory | "all">("all");
  const [lightboxPhoto, setLightboxPhoto] = useState<GalleryPhoto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const lightboxCloseRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const handleCategoryChange = (cat: GalleryCategory | "all") => {
    setActiveCategory(cat);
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

  const openLightbox = (photo: GalleryPhoto) => {
    lastFocusedRef.current = document.activeElement as HTMLElement;
    setLightboxPhoto(photo);
  };

  const closeLightbox = () => {
    setLightboxPhoto(null);
    // Restore focus to the tile that opened the lightbox.
    requestAnimationFrame(() => lastFocusedRef.current?.focus?.());
  };

  useEffect(() => {
    if (!lightboxPhoto) return;
    lightboxCloseRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [lightboxPhoto]);

  return (
    <>
      <Navbar />
      <MobileBookBar />
      <main className="min-h-screen pb-24 lg:pb-0">
        <section className="relative pt-32 pb-16 px-4">
          <div className="absolute inset-0 bg-gradient-to-b from-[#1a1816] to-[#0d0c0b]" />
          <div className="relative z-10 max-w-4xl mx-auto text-center">
            <FadeIn>
              <span className="text-[#c5a880] text-xs font-semibold tracking-[0.25em] uppercase">Lookbook</span>
              <h1 className="text-5xl sm:text-6xl font-bold text-white mt-4 mb-6" style={{ fontFamily: "var(--font-display)" }}>Gallery & Transformations</h1>
              <p className="text-[#b7aa9c] text-lg max-w-xl mx-auto">Real results from real clients at Uptown Hair Birtamode — filter by style and find your next look.</p>
            </FadeIn>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 pb-24">
          <FadeIn>
            <div className="flex flex-wrap justify-center gap-3 mb-10" role="group" aria-label="Filter photos by category">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={activeCategory === cat}
                  onClick={() => handleCategoryChange(cat)}
                  className={`flex min-h-11 items-center px-5 py-2 rounded-full text-sm font-medium border transition-all ${activeCategory === cat ? "bg-[#c5a880] border-[#c5a880] text-[#141312]" : "border-[#2e2b26] text-[#b7aa9c] hover:border-[#c5a880] hover:text-[#c5a880]"}`}
                >
                  {cat === "all" ? "All Photos" : cat}
                </button>
              ))}
            </div>
            {(user?.role === "OWNER" || user?.role === "ADMIN") && (
              <div className="text-center mb-6">
                <Link href="/admin" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#c5a880]/30 bg-[#c5a880]/10 px-5 py-2 text-xs text-[#c5a880] transition-colors hover:bg-[#c5a880]/20">
                  Manage gallery photos →
                </Link>
              </div>
            )}
          </FadeIn>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 auto-rows-[140px] sm:auto-rows-[170px]">
              {[...Array(8)].map((_, i) => (
                <div key={i} className={`glass-card rounded-2xl animate-pulse ${i % 7 === 0 ? "row-span-2 sm:col-span-2" : i % 5 === 0 ? "row-span-2" : "row-span-2 sm:row-span-1"}`} />
              ))}
            </div>
          ) : error ? (
            <div role="alert" className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-2xl border border-[#2e2b26] bg-[#141312] p-8 text-center">
              <AlertCircle className="h-8 w-8 text-[#c86d51]" aria-hidden="true" />
              <p className="text-[#e0d8cd]">We couldn&apos;t load the gallery right now.</p>
              <button
                type="button"
                onClick={() => {
                  setError(false);
                  setLoading(true);
                  setReloadKey((k) => k + 1);
                }}
                className="min-h-11 rounded-xl bg-[#c5a880] px-5 py-2.5 font-semibold text-[#141312] hover:bg-[#dfc8a8]"
              >
                Try again
              </button>
            </div>
          ) : photos.length === 0 ? (
            <p role="status" className="py-16 text-center text-[#b7aa9c]">No photos in this category yet. Please check back soon.</p>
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
                    onClick={() => openLightbox(photo)}
                    aria-label={`View photo: ${photo.caption}`}
                    className={`group relative overflow-hidden rounded-2xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a880] ${i % 7 === 0 ? "row-span-2 sm:col-span-2" : i % 5 === 0 ? "row-span-2" : "row-span-2 sm:row-span-1"}`}
                  >
                    <Image src={photo.imageUrl} alt={photo.caption} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                    <span className="gallery-caption absolute inset-0 bg-gradient-to-t from-[#0d0c0b]/85 via-transparent to-transparent" aria-hidden="true" />
                    <span className="gallery-caption absolute bottom-0 left-0 right-0 block p-4" aria-hidden="true">
                      <span className="rounded-full border border-[#c5a880]/30 bg-[#c5a880]/20 px-2 py-0.5 text-xs text-[#c5a880]">{photo.category}</span>
                      <span className="mt-2 block text-xs leading-tight text-white">{photo.caption}</span>
                    </span>
                    <span className="gallery-caption absolute right-3 top-3" aria-hidden="true">
                      <span className="flex items-center gap-1 rounded-full bg-[#141312]/80 px-2 py-1">
                        <Heart className="h-3 w-3 text-[#c86d51]" />
                        <span className="text-[10px] text-[#c5a880]">{photo.likesCount}</span>
                      </span>
                    </span>
                  </motion.button>
                ))}
              </motion.div>
            </AnimatePresence>
          )}
        </section>
      </main>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
            onClick={closeLightbox}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={`Photo: ${lightboxPhoto.caption}`}
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="relative w-full max-w-3xl"
              onClick={(e) => e.stopPropagation()}
            >
              <Image src={lightboxPhoto.imageUrl} alt={lightboxPhoto.caption} width={1200} height={900} sizes="90vw" className="max-h-[80vh] w-full rounded-2xl object-contain" />
              <div className="mt-4 flex items-start justify-between gap-4">
                <div>
                  <span className="rounded-full border border-[#c5a880]/30 bg-[#c5a880]/20 px-2 py-0.5 text-xs text-[#c5a880]">{lightboxPhoto.category}</span>
                  <p className="mt-2 text-sm text-[#e0d8cd]">{lightboxPhoto.caption}</p>
                </div>
                <div className="flex items-center gap-1.5 text-sm text-[#c5a880]"><Heart className="h-4 w-4" />{lightboxPhoto.likesCount}</div>
              </div>
              <button
                ref={lightboxCloseRef}
                type="button"
                onClick={closeLightbox}
                aria-label="Close photo viewer"
                className="absolute -right-2 -top-2 flex h-11 w-11 items-center justify-center rounded-full bg-[#2e2b26] transition-colors hover:bg-[#3e3b36] sm:-right-4 sm:-top-4"
              >
                <X className="h-5 w-5 text-white" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <Footer />
    </>
  );
}
