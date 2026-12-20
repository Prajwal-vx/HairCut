"use client";

import { Star, Sparkles } from "lucide-react";
import Image from "next/image";
import type { Stylist } from "@/lib/types";

interface StylistSelectorProps {
  stylists: Stylist[];
  selectedStylist: Stylist | "any" | null;
  onSelectStylist: (stylist: Stylist | "any") => void;
}

const cardBase =
  "w-full rounded-2xl border border-[#2e2b26] bg-[#141312] p-4 text-left transition-all hover:border-[#d7192d]/40 hover:-translate-y-0.5 sm:p-6";
const selectedStyles = "border-[#d7192d] bg-[#d7192d]/10 shadow-lg shadow-[#d7192d]/10";

export function StylistSelector({
  stylists,
  selectedStylist,
  onSelectStylist,
}: StylistSelectorProps) {
  const isAnySelected = selectedStylist === "any";

  return (
    <div className="space-y-4" role="group" aria-label="Choose a stylist">
      {/* Any Available Stylist option */}
      <button
        type="button"
        aria-pressed={isAnySelected}
        onClick={() => onSelectStylist("any")}
        className={`${cardBase} min-h-[88px] ${isAnySelected ? selectedStyles : ""}`}
      >
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-[#d7192d]/20 border border-[#d7192d]/40 flex items-center justify-center shrink-0">
            <Sparkles className="w-6 h-6 text-[#ff5263]" />
          </div>
          <div>
            <h4 className="font-semibold text-white">Any Available Stylist</h4>
            <p className="text-xs text-[#b7aa9c] mt-0.5">
              We&apos;ll automatically assign the first available skilled stylist for your selected time.
            </p>
          </div>
        </div>
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {stylists
          .filter((s) => s.active)
          .map((stylist) => {
            const isSelected = selectedStylist !== "any" && selectedStylist?.id === stylist.id;

            return (
              <button
                key={stylist.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectStylist(stylist)}
                className={`${cardBase} min-h-[112px] ${isSelected ? selectedStyles : ""}`}
              >
                <div className="flex gap-4 items-center">
                  <div className="relative w-16 h-16 rounded-full overflow-hidden shrink-0 border border-[#2e2b26]">
                    <Image
                      src={stylist.photoUrl}
                      alt={stylist.name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-white truncate">{stylist.name}</h4>
                      <span className="flex items-center gap-1 text-xs text-[#ff5263]">
                        <Star className="w-3.5 h-3.5 fill-[#d7192d]" aria-hidden="true" />
                        <span aria-label={`Rated ${stylist.rating} out of 5`}>{stylist.rating}</span>
                      </span>
                    </div>
                    <p className="text-xs text-[#ff5263] mt-0.5">{stylist.specialty}</p>
                    <p className="text-[11px] text-[#b7aa9c] mt-1 line-clamp-1">{stylist.bio}</p>
                  </div>
                </div>
              </button>
            );
          })}
      </div>
    </div>
  );
}
