"use client";

import { useCallback, useEffect, useRef } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { blurPlaceholder, imageSizes } from "@/lib/images";
import type { GalleryPhoto } from "@/lib/types";

interface PhotoLightboxProps {
  photos: GalleryPhoto[];
  activeIndex: number | null;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * A familiar full-screen photo viewer: click a tile, browse with the arrow
 * keys or on-screen controls, close with Escape. Focus returns to the tile
 * that opened it, and the page behind the dialog cannot be scrolled.
 */
export function PhotoLightbox({
  photos,
  activeIndex,
  onIndexChange,
  onClose,
}: PhotoLightboxProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const activeIndexRef = useRef(activeIndex);
  const photosRef = useRef(photos);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
    photosRef.current = photos;
  }, [activeIndex, photos]);

  const index =
    activeIndex !== null && activeIndex >= 0 && activeIndex < photos.length
      ? activeIndex
      : null;
  const photo = index === null ? null : photos[index];
  const isOpen = Boolean(photo);

  const step = useCallback(
    (direction: number) => {
      const current = activeIndexRef.current;
      const list = photosRef.current;
      if (current === null || list.length < 2) return;
      onIndexChange((current + direction + list.length) % list.length);
    },
    [onIndexChange]
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        step(-1);
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        step(1);
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)
      ).filter((element) => element.getClientRects().length > 0);
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (
        event.shiftKey &&
        (active === first || !dialogRef.current.contains(active))
      ) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (active === last || !dialogRef.current.contains(active))
      ) {
        event.preventDefault();
        first.focus();
      }
    },
    [onClose, step]
  );

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = window.requestAnimationFrame(() => closeRef.current?.focus());
    document.addEventListener("keydown", handleKeyDown, true);

    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("keydown", handleKeyDown, true);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, [isOpen, handleKeyDown]);

  return (
    <AnimatePresence>
      {photo && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="dark-panel fixed inset-0 z-[80] flex items-center justify-center bg-black/95 p-3 sm:p-6"
          onClick={onClose}
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={`Photo viewer: ${photo.caption}`}
            initial={{ scale: 0.97, y: 8 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.97, y: 8 }}
            transition={{ duration: 0.2 }}
            onClick={(event) => event.stopPropagation()}
            className="relative flex h-full max-h-[92dvh] w-full max-w-6xl flex-col"
          >
            <div className="flex items-center justify-between gap-3 pb-3 text-xs text-[#b7aa9c]">
              <span aria-live="polite">
                {index !== null ? index + 1 : 1} of {photos.length}
              </span>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close photo viewer"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#3d3932] px-4 text-sm font-medium text-[#e0d8cd] transition-colors hover:border-[#d7192d] hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" /> Close
              </button>
            </div>

            <div className="relative min-h-0 flex-1">
              <Image
                key={photo.id}
                src={photo.imageUrl}
                alt={photo.caption}
                fill
                sizes={imageSizes.lightbox}
                {...blurPlaceholder}
                className="object-contain"
              />

              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label="Previous photo"
                    className="absolute left-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/70 text-white transition-colors hover:border-[#d7192d] hover:bg-black"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label="Next photo"
                    className="absolute right-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/70 text-white transition-colors hover:border-[#d7192d] hover:bg-black"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            <div className="mt-3 flex flex-col gap-2 border-t border-[#2e2b26] pt-3 sm:flex-row sm:items-start sm:justify-between">
              <div aria-live="polite">
                <span className="inline-flex rounded-full border border-[#d7192d]/30 bg-[#d7192d]/20 px-2 py-0.5 text-[11px] text-[#ff5263]">
                  {photo.category}
                </span>
                <p className="mt-2 text-sm leading-6 text-[#f3efe6]">
                  {photo.caption}
                </p>
              </div>
              <p className="shrink-0 text-xs text-[#ff5263]">
                {photo.likesCount} likes
              </p>
            </div>

            <p className="sr-only">
              Use the left and right arrow keys to browse photos. Press Escape to
              close the viewer.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
