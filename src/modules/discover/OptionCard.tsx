"use client";

import type { KeyboardEvent, ReactNode } from "react";
import { CheckCircle2 } from "lucide-react";

export function OptionCard<T extends string>({
  id,
  selected,
  onSelect,
  icon,
  label,
  description,
}: {
  id: T;
  selected: T;
  onSelect: (v: T) => void;
  icon: ReactNode;
  label: string;
  description?: string;
}) {
  const active = selected === id;

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(event.key)) return;
    event.preventDefault();
    const group = event.currentTarget.closest('[role="radiogroup"]');
    const radios = Array.from(group?.querySelectorAll<HTMLButtonElement>('[role="radio"]') || []);
    const index = radios.indexOf(event.currentTarget);
    if (index === -1 || radios.length === 0) return;
    const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
    const next = radios[(index + step + radios.length) % radios.length];
    next.focus();
    next.click();
  };

  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      tabIndex={active ? 0 : -1}
      onKeyDown={handleKeyDown}
      onClick={() => onSelect(id)}
      className={`p-4 rounded-xl border text-left transition-all duration-200 flex flex-col gap-1 ${
        active
          ? "border-[#d7192d] bg-[#d7192d]/10 shadow-lg shadow-[#d7192d]/10"
          : "border-[#2e2b26] bg-[#1a1816]/60 hover:border-[#3e3a34] hover:bg-[#1f1d1a]/80"
      }`}
    >
      <span aria-hidden="true" className="text-2xl leading-none">{icon}</span>
      <span className={`font-semibold text-sm mt-1 ${active ? "text-white" : "text-[#e0d8cd]"}`}>
        {label}
      </span>
      {description && (
        <span className="text-[11px] text-[#8c827a] leading-relaxed">{description}</span>
      )}
      {active && (
        <CheckCircle2 className="w-4 h-4 text-[#ff5263] mt-1 self-end" />
      )}
    </button>
  );
}
