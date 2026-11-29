"use client";

import React from "react";
import { Camera, SkipForward, Shield, ArrowRight } from "lucide-react";

interface DiscoverStepPhotoProps {
  photoUrl: string | null;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onPhotoChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSkip: () => void;
  onContinue: () => void;
}

export function DiscoverStepPhoto({
  photoUrl,
  fileInputRef,
  onPhotoChange,
  onSkip,
  onContinue,
}: DiscoverStepPhotoProps) {
  return (
    <div className="p-6 sm:p-10 space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-display font-semibold text-white">
          Add a photo for better suggestions
        </h2>
        <p className="text-xs sm:text-sm text-[#a09080] mt-1">
          Optional — we can still suggest great styles without one.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Upload photo */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="relative flex flex-col items-center justify-center gap-3 p-8 rounded-xl border-2 border-dashed border-[#2e2b26] hover:border-[#d7192d] bg-[#1a1816]/40 hover:bg-[#d7192d]/5 transition-all duration-200 group"
        >
          {photoUrl ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photoUrl}
                alt="Uploaded preview"
                width={96}
                height={96}
                loading="lazy"
                decoding="async"
                className="w-24 h-24 rounded-full object-cover border-2 border-[#d7192d]"
              />
              <span className="text-sm text-[#ff5263] font-medium">Change photo</span>
            </>
          ) : (
            <>
              <div className="w-14 h-14 rounded-full bg-[#d7192d]/10 border border-[#d7192d]/30 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Camera className="w-6 h-6 text-[#ff5263]" />
              </div>
              <div className="text-center">
                <p className="text-sm font-semibold text-white">Upload a photo</p>
                <p className="text-xs text-[#8c827a] mt-0.5">JPG, PNG up to 5 MB</p>
              </div>
            </>
          )}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          aria-label="Upload a photo from your device"
          tabIndex={-1}
          className="hidden"
          onChange={onPhotoChange}
        />

        {/* Skip */}
        <button
          type="button"
          onClick={onSkip}
          className="flex flex-col items-center justify-center gap-3 p-8 rounded-xl border border-[#2e2b26] bg-[#1a1816]/40 hover:border-[#3e3a34] hover:bg-[#1f1d1a]/80 transition-all duration-200"
        >
          <div className="w-14 h-14 rounded-full bg-[#1e1c19] border border-[#2e2b26] flex items-center justify-center">
            <SkipForward className="w-6 h-6 text-[#a09080]" />
          </div>
          <div className="text-center">
            <p className="text-sm font-semibold text-[#e0d8cd]">Skip — answer questions instead</p>
            <p className="text-xs text-[#8c827a] mt-0.5">No photo needed</p>
          </div>
        </button>
      </div>

      {/* Privacy note */}
      <div className="flex items-center gap-2 text-xs text-[#6e665e] bg-[#1a1816] border border-[#2e2b26] rounded-lg px-4 py-3">
        <Shield className="w-4 h-4 text-[#ff5263] shrink-0" />
        <span>Your photo stays on your device — it is never uploaded to our servers.</span>
      </div>

      {photoUrl && (
        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onContinue}
            className="inline-flex min-h-11 items-center gap-2 px-6 py-3 rounded-xl bg-[#d7192d] text-[#0d0c0b] font-semibold text-sm hover:bg-[#a30e21] transition-colors shadow-lg shadow-[#d7192d]/20"
          >
            Continue <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
