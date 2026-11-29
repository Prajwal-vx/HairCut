import Link from "next/link";
import { Home, Scissors, CalendarDays, MessageCircle } from "lucide-react";
import { Metadata } from "next";

export const metadata: Metadata = { title: "Page Not Found", robots: { index: false, follow: false } };

export default function NotFound() {
  return (
    <main className="dark-panel grid min-h-screen place-items-center bg-[#0d0c0b] px-4 py-20 text-center">
      <div className="max-w-lg">
        <Scissors className="mx-auto mb-6 h-10 w-10 text-[#ff5263]" aria-hidden="true" />
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[#ff5263]">404 · Page not found</p>
        <h1 className="mt-4 font-display text-5xl text-white sm:text-6xl">This page took a wrong turn.</h1>
        <p className="mt-4 text-[#a8a29e]">The page may have moved, or the address may be incorrect.</p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#d7192d] px-5 py-3 font-semibold text-[#141312] hover:bg-[#a30e21]"><Home className="h-4 w-4" aria-hidden="true" />Back to home</Link>
          <Link href="/book" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#57534e] px-5 py-3 font-semibold text-white hover:border-[#d7192d]"><CalendarDays className="h-4 w-4" aria-hidden="true" />Book an appointment</Link>
          <Link href="/contact" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#57534e] px-5 py-3 font-semibold text-white hover:border-[#d7192d]"><MessageCircle className="h-4 w-4" aria-hidden="true" />Contact us</Link>
        </div>
      </div>
    </main>
  );
}
