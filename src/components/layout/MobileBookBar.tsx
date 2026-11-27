"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  isActivePath,
  mobileNavLinks,
} from "@/components/layout/navigation";

interface TabItem {
  href: string;
  label: string;
  title: string;
  icon: LucideIcon;
  active: boolean;
  primary?: boolean;
}

/**
 * Familiar five-destination tab bar, following the pattern people already
 * know from modern apps: primary destinations on the edges, the create/action
 * item in the centre. The `mobile-book-bar` class is kept so the shared safe
 * area and floating-element offsets continue to apply.
 */
export default function MobileBookBar() {
  const pathname = usePathname();
  const { user } = useAuth();

  const accountHref = user ? "/dashboard" : "/auth";
  const accountActive = ["/dashboard", "/passport", "/style-dna", "/barber-brief"].some((path) => isActivePath(pathname, path));

  const tabs: TabItem[] = mobileNavLinks.map((link) => {
    if (link.href === "/dashboard") {
      return {
        href: accountHref,
        label: user ? "Account" : "Sign In",
        title: user ? "My account" : "Sign in",
        icon: link.icon,
        active: accountActive,
      };
    }
    return {
      href: link.href,
      label: link.shortLabel ?? link.label,
      title: link.label,
      icon: link.icon,
      active: isActivePath(pathname, link.href),
      primary: link.href === "/book",
    };
  });

  return (
    <nav
      aria-label="Mobile navigation"
      className="mobile-book-bar fixed inset-x-0 bottom-0 z-40 xl:hidden"
    >
      <div className="border-t border-[#2e2b26] bg-[#0d0c0b]/95 px-2 pt-1.5 backdrop-blur-md pb-safe">
        <div className="mx-auto flex max-w-lg items-stretch justify-around gap-0.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                title={tab.title}
                aria-label={tab.title}
                aria-current={tab.active ? "page" : undefined}
                className={`group relative flex min-h-14 flex-1 flex-col items-center justify-center gap-1 rounded-lg px-1 py-1 text-[10px] font-medium leading-none transition-colors ${tab.active ? "text-[#dfc8a8]" : "text-[#b7aa9c] hover:text-[#dfc8a8]"}`}
              >
                {tab.active && (
                  <span aria-hidden="true" className="absolute inset-x-3 top-0 h-0.5 rounded-full bg-[#c5a880]" />
                )}
                <span
                  aria-hidden="true"
                  className={`flex items-center justify-center rounded-full transition-all ${tab.primary ? "h-10 w-10 bg-[#c5a880] text-[#141312] shadow-lg shadow-[#c5a880]/25 group-hover:brightness-105 group-active:scale-95" : "h-6 w-6"}`}
                >
                  <Icon className="h-5 w-5" strokeWidth={tab.primary ? 2.4 : 2} />
                </span>
                <span className="truncate">{tab.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
