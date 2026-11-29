"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, MessageCircle, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Modal } from "@/components/ui/Modal";

const searchItems = [
  { label: "Home", href: "/", keywords: "welcome salon uptown" },
  { label: "Visual guide — explore everything", href: "/explore", keywords: "overview tour photos what included explore guide images services stylists tools" },
  { label: "Services & pricing", href: "/services", keywords: "haircut beard color treatment price" },
  { label: "Style diagnostic", href: "/consultation", keywords: "consultation hair advice" },
  { label: "Stylists", href: "/stylists", keywords: "barber team staff" },
  { label: "Gallery", href: "/gallery", keywords: "photos lookbook hairstyles" },
  { label: "Book an appointment", href: "/book", keywords: "reservation schedule visit" },
  { label: "Contact us", href: "/contact", keywords: "phone address directions message" },
  { label: "About Uptown Hair", href: "/about", keywords: "salon story location" },
  { label: "Privacy policy", href: "/privacy", keywords: "data privacy cookies" },
  { label: "Terms of use", href: "/terms", keywords: "terms rules conditions" },
  { label: "Data declaration", href: "/data-declaration", keywords: "data privacy records storage" },
];

const CONSENT_KEY = "uptown-cookie-consent";
const CONSENT_EVENT = "uptown-cookie-consent";

export function ScrollProgress() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let frame: number | null = null;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? (window.scrollY / max) * 100 : 0);
    };
    const schedule = () => {
      if (frame !== null) return;
      frame = window.requestAnimationFrame(() => {
        frame = null;
        update();
      });
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, []);
  return <div aria-hidden="true" className="fixed inset-x-0 top-0 z-[60] h-0.5 bg-transparent"><div className="h-full bg-[#b41429] transition-[width] duration-150" style={{ width: `${progress}%` }} /></div>;
}

export function BackToTop() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    let frame: number | null = null;
    const update = () => setVisible(window.scrollY > 500);
    const schedule = () => {
      if (frame !== null) return;
      frame = window.requestAnimationFrame(() => {
        frame = null;
        update();
      });
    };
    window.addEventListener("scroll", schedule, { passive: true });
    update();
    return () => {
      window.removeEventListener("scroll", schedule);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, []);
  return <AnimatePresence>{visible && <motion.button type="button" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })} aria-label="Back to top" className="fixed bottom-24 right-5 z-40 flex h-11 w-11 items-center justify-center rounded-lg border border-[#ded5c8] bg-[#fffdf8] text-[#9e1e30] transition-colors hover:bg-[#fff1f3]"><ArrowUp className="h-5 w-5" /></motion.button>}</AnimatePresence>;
}

export function FloatingContact() {
  return <Link href="/contact" aria-label="Contact Uptown Hair" className="floating-contact fixed bottom-6 left-5 z-40 flex min-h-11 items-center gap-2 rounded-lg bg-[#b41429] px-4 py-3 text-sm font-semibold text-[#fffdf8] transition-colors hover:bg-[#8e1022]"><MessageCircle className="h-4 w-4" /> <span className="hidden sm:inline">Need help?</span></Link>;
}

export function CookieBanner() {
  const [consent, setConsent] = useState<string | null>(null);
  useEffect(() => {
    const sync = () => setConsent(localStorage.getItem(CONSENT_KEY));
    const reopen = () => setConsent(null);
    sync();
    window.addEventListener(CONSENT_EVENT, sync);
    window.addEventListener("uptown:open-cookie-settings", reopen);
    return () => {
      window.removeEventListener(CONSENT_EVENT, sync);
      window.removeEventListener("uptown:open-cookie-settings", reopen);
    };
  }, []);
  const choose = (value: "accepted" | "rejected") => {
    localStorage.setItem(CONSENT_KEY, value);
    window.dispatchEvent(new Event(CONSENT_EVENT));
  };
  return <AnimatePresence>{consent === null && <motion.aside role="region" aria-label="Cookie preferences" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="cookie-banner fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-2xl rounded-lg border border-[#ded5c8] bg-[#fffdf8] p-5 shadow-xl"><div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="text-sm font-semibold text-[#24211e]">Cookie preferences</h2><p className="mt-1 text-xs leading-relaxed text-[#645b50]">Essential cookies keep sign-in working. Optional analytics run only if you allow them. <Link className="inline-flex min-h-11 items-center text-[#9e1e30] underline" href="/privacy">Privacy details</Link>.</p></div><div className="flex shrink-0 flex-wrap gap-2"><button type="button" onClick={() => choose("accepted")} className="min-h-11 rounded-lg bg-[#b41429] px-4 py-2 text-xs font-semibold text-[#fffdf8] transition-colors hover:bg-[#8e1022]">Allow analytics</button><button type="button" onClick={() => choose("rejected")} className="min-h-11 rounded-lg border border-[#ded5c8] px-4 py-2 text-xs text-[#645b50] transition-colors hover:border-[#b41429] hover:text-[#24211e]">Essential only</button></div></div></motion.aside>}</AnimatePresence>;
}

export function CookieSettingsButton() {
  return <button type="button" onClick={() => window.dispatchEvent(new Event("uptown:open-cookie-settings"))} className="inline-flex min-h-11 items-center text-[#645b50] text-xs transition-colors hover:text-[#9e1e30]">Cookie preferences</button>;
}

export function SiteSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); setOpen(true); } if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => { const openSearch = () => setOpen(true); window.addEventListener("uptown:open-search", openSearch); return () => window.removeEventListener("uptown:open-search", openSearch); }, []);
  useEffect(() => { if (open) searchInputRef.current?.focus(); }, [open]);
  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    return searchItems.filter(({ label, keywords }) => `${label} ${keywords}`.toLowerCase().includes(term));
  }, [query]);
  return (
    <Modal
      isOpen={open}
      onClose={() => setOpen(false)}
      title="Search Uptown Hair"
      description="Find services, pages, and salon information."
      maxWidth="xl"
    >
      <div className="flex items-center gap-3 rounded-lg border border-[#ded5c8] bg-[#fffdf8] px-3">
        <Search className="h-5 w-5 shrink-0 text-[#b41429]" aria-hidden="true" />
        <label htmlFor="site-search-input" className="sr-only">Search pages and services</label>
        <input
          ref={searchInputRef}
          id="site-search-input"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search pages, services, or topics..."
          className="min-h-12 min-w-0 flex-1 bg-transparent text-base text-[#24211e] outline-none placeholder:text-[#756b5e]"
        />
      </div>
      <nav id="site-search-results" aria-label="Search results" className="mt-3 max-h-80 overflow-y-auto">
        {results.length ? (
          <ul className="space-y-1" aria-live="polite">
            {results.map(({ label, href }) => (
              <li key={href}>
                <Link href={href} onClick={() => setOpen(false)} className="flex min-h-11 items-center rounded-lg px-3 text-sm text-[#24211e] transition-colors hover:bg-[#fff1f3] hover:text-[#9e1e30]">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p role="status" className="px-3 py-5 text-sm text-[#645b50]">No matching pages found. Try a service name or another keyword.</p>
        )}
      </nav>
      <p className="mt-3 border-t border-[#ded5c8] pt-3 text-xs text-[#645b50]">
        Press <kbd className="rounded border border-[#ded5c8] px-1.5 py-0.5">Esc</kbd> to close · <kbd className="rounded border border-[#ded5c8] px-1.5 py-0.5">Ctrl K</kbd> to search
      </p>
    </Modal>
  );
}

export function UTMTracker() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const keys = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];
    const values = Object.fromEntries(keys.filter((key) => params.get(key)).map((key) => [key, params.get(key)]));
    if (Object.keys(values).length && !sessionStorage.getItem("uptown-utm")) sessionStorage.setItem("uptown-utm", JSON.stringify({ ...values, landingPage: window.location.pathname, capturedAt: new Date().toISOString() }));
  }, []);
  return null;
}

function ConsentAwareAnalytics() {
  const analyticsId = process.env.NEXT_PUBLIC_GA_ID?.trim();
  useEffect(() => {
    if (!analyticsId) return;
    const syncAnalytics = () => {
      const scriptId = "uptown-google-analytics";
      const allowed = localStorage.getItem(CONSENT_KEY) === "accepted";
      if (!allowed) {
        document.getElementById(scriptId)?.remove();
        return;
      }
      if (document.getElementById(scriptId)) return;
      const w = window as Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
      w.dataLayer = w.dataLayer || [];
      w.gtag = w.gtag || ((...args: unknown[]) => w.dataLayer?.push(args));
      w.gtag("js", new Date());
      w.gtag("config", analyticsId);
      const campaign = sessionStorage.getItem("uptown-utm");
      if (campaign && !sessionStorage.getItem("uptown-utm-event-sent")) {
        try {
          w.gtag("event", "campaign_visit", JSON.parse(campaign));
          sessionStorage.setItem("uptown-utm-event-sent", "1");
        } catch {
          sessionStorage.removeItem("uptown-utm");
        }
      }
      const script = document.createElement("script");
      script.id = scriptId;
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(analyticsId)}`;
      document.head.appendChild(script);
    };
    syncAnalytics();
    window.addEventListener(CONSENT_EVENT, syncAnalytics);
    return () => window.removeEventListener(CONSENT_EVENT, syncAnalytics);
  }, [analyticsId]);
  return null;
}

export default function SiteUtilities() {
  return <><ScrollProgress /><SiteSearch /><CookieBanner /><BackToTop /><FloatingContact /><UTMTracker /><ConsentAwareAnalytics /></>;
}
