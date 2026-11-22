import Link from "next/link";
import { Home, Scissors, CalendarDays, MessageCircle } from "lucide-react";
import { Metadata } from "next";

export const metadata: Metadata = { title: "Page Not Found", robots: { index: false, follow: false } };

export default function NotFound() {
  return (
    <main className="min-h-screen grid place-items-center bg-[#0d0c0b] px-4 py-20 text-center">
      <div className="max-w-lg">
        <Scissors className="mx-auto mb-6 h-10 w-10 text-[#c5a880]" aria-hidden="true" />
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[#c5a880]">404 · Page not found</p>
        <h1 className="mt-4 font-display text-5xl text-white sm:text-6xl">This page took a wrong turn.</h1>
        <p className="mt-4 text-[#a8a29e]">The page may have moved, or the address may be incorrect.</p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#c5a880] px-5 py-3 font-semibold text-[#141312] hover:bg-[#d4b898]"><Home className="h-4 w-4" />Back to home</Link>
          <Link href="/book" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#57534e] px-5 py-3 font-semibold text-white hover:border-[#c5a880]"><CalendarDays className="h-4 w-4" />Book an appointment</Link>
          <Link href="/contact" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#57534e] px-5 py-3 font-semibold text-white hover:border-[#c5a880]"><MessageCircle className="h-4 w-4" />Contact us</Link>
        </div>
      </div>
    </main>
  );
}
