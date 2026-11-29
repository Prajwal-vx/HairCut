import type { ReactNode } from "react";

interface PageHeaderProps {
  eyebrow: string;
  title: ReactNode;
  description: string;
  children?: ReactNode;
}

/**
 * Shared editorial page intro. One dark surface gives the warm light pages a
 * calm point of contrast, while keeping every public heading aligned.
 */
export function PageHeader({ eyebrow, title, description, children }: PageHeaderProps) {
  return (
    <section className="dark-panel border-b border-[#26231f] bg-[#141312] px-4 pb-14 pt-10 sm:pb-16 sm:pt-12">
      <div className="relative mx-auto max-w-4xl text-center">
        <p className="text-[11px] font-bold uppercase tracking-[.24em] text-[#ff5263]">{eyebrow}</p>
        <h1 className="mt-4 font-display text-[clamp(2.5rem,7vw,4.5rem)] font-bold leading-[1.02] text-white">
          {title}
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#b7aa9c] sm:text-base">
          {description}
        </p>
        {children}
      </div>
    </section>
  );
}
