"use client";
import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Clock, Phone, Send, CheckCircle, Mail } from "lucide-react";
import PublicPageChrome from "@/components/layout/PublicPageChrome";
import { FadeIn } from "@/components/motion/FadeIn";
import { salonBrand, salonHours } from "@/lib/branding";
import Link from "next/link";
import { CopyButton } from "@/components/ui/CopyButton";
import { PageHeader } from "@/components/ui/PageHeader";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", phone: "", email: "", message: "" });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const successHeadingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (sent) successHeadingRef.current?.focus();
  }, [sent]);

  const [sending, setSending] = useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSending(true);
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "We could not send your message.");
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "We could not send your message.");
    } finally {
      setSending(false);
    }
  };

  return (
    <PublicPageChrome>
      <main className="min-h-screen pb-24 lg:pb-0">
        <PageHeader
          eyebrow="Get In Touch"
          title="Visit Us or Send a Message"
          description="Find us at Ratan Complex, Bhadrapur Bus Stand, Birtamode. Walk in or book ahead for a guaranteed time."
        />

        <section className="page-shell pb-20 pt-14 sm:pb-24 sm:pt-16">
          <div className="grid gap-6 lg:grid-cols-2 lg:gap-10">
            {/* Contact Info */}
            <FadeIn>
              <div className="space-y-6">
                <div className="rounded-lg border border-[#ded5c8] bg-white p-6">
                  <div className="flex gap-4">
                    <div className="flex h-12 w-12 flex-none items-center justify-center rounded-lg border border-[#ded5c8] bg-[#f7f3ec]">
                      <MapPin className="w-5 h-5 text-[#ff5263]" />
                    </div>
                    <div>
                      <h2 className="mb-1 font-semibold text-[#2c2823]">Location</h2>
                      <p className="text-[#78716c] text-sm leading-relaxed">
                        Ratan Complex, Bhadrapur Bus Stand<br />
                        Birtamode, Jhapa, Nepal
                      </p>
                      <a href={salonBrand.mapUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-11 items-center text-xs text-[#ff5263] hover:underline">
                        Open in Google Maps →
                      </a>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-[#ded5c8] bg-white p-6">
                  <div className="flex gap-4">
                    <div className="flex h-12 w-12 flex-none items-center justify-center rounded-lg border border-[#ded5c8] bg-[#f7f3ec]">
                      <Clock className="w-5 h-5 text-[#ff5263]" />
                    </div>
                    <div>
                      <h2 className="mb-2 font-semibold text-[#2c2823]">Opening Hours</h2>
                      <div className="space-y-1 text-sm text-[#b7aa9c]">
                        {salonHours.map((entry) => (
                          <div key={entry.days} className="flex justify-between gap-8">
                            <span>{entry.days}</span>
                            <span className={entry.tone === "holiday" ? "text-[#f29a7e]" : "text-[#e0d8cd]"}>{entry.hours}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-[#ded5c8] bg-white p-6">
                  <div className="flex gap-4">
                    <div className="flex h-12 w-12 flex-none items-center justify-center rounded-lg border border-[#ded5c8] bg-[#f7f3ec]">
                      <Phone className="w-5 h-5 text-[#ff5263]" />
                    </div>
                    <div>
                      <h2 className="mb-1 font-semibold text-[#2c2823]">Phone</h2>
                      <div className="flex flex-wrap items-center gap-3"><a href={`tel:${salonBrand.phone}`} className="inline-flex min-h-11 items-center text-[#ff5263] hover:underline">{salonBrand.phoneDisplay}</a><CopyButton value={salonBrand.phone} label="Copy number" /></div>
                      <p className="text-[#78716c] text-xs mt-1">Direct inquiries, wedding party packages, or corporate bookings.</p>
                      {salonBrand.contactEmail && <a href={`mailto:${salonBrand.contactEmail}`} className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm text-[#ff5263] hover:underline"><Mail className="h-4 w-4" />{salonBrand.contactEmail}</a>}
                    </div>
                  </div>
                </div>

                {/* Map Card */}
                <div className="rounded-lg border border-[#ded5c8] bg-white p-6">
                  <h2 className="mb-3 flex items-center gap-2 font-semibold text-[#2c2823]">
                    <MapPin className="w-4 h-4 text-[#ff5263]" /> Directions
                  </h2>
                  <div className="flex h-48 w-full flex-col items-center justify-center rounded-lg border border-[#ded5c8] bg-[#f7f3ec] p-4 text-center">
                    <p className="mb-1 font-bold text-[#2c2823]">{salonBrand.name}</p>
                    <p className="text-[#78716c] text-xs mb-3">Ratan Complex, Bhadrapur Bus Stand, Birtamode, Jhapa, Nepal</p>
                    <a
                      href={salonBrand.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center rounded-lg bg-[#d7192d] px-4 py-2 text-xs font-bold text-[#141312] transition-colors hover:bg-[#a30e21]"
                    >
                      Get Directions via Google Maps
                    </a>
                  </div>
                </div>
              </div>
            </FadeIn>

            {/* Contact Form */}
            <FadeIn delay={0.2}>
              <div className="rounded-lg border border-[#ded5c8] bg-white p-6 sm:p-8">
                {sent ? (
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-12">
                    <CheckCircle className="w-16 h-16 text-[#ff5263] mx-auto mb-4" />
                    <h2 ref={successHeadingRef} tabIndex={-1} className="mb-2 font-display text-2xl font-bold text-[#2c2823] outline-none">Message sent</h2>
                    <p role="status" aria-live="polite" className="text-[#b7aa9c]">Thank you for contacting us. The salon will get back to you soon.</p>
                    <button type="button" onClick={() => setSent(false)} className="mt-6 inline-flex min-h-11 items-center text-sm text-[#ff5263] hover:underline">Send another message</button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} aria-busy={sending} className="space-y-5">
                    <h2 className="mb-6 font-display text-2xl font-bold text-[#2c2823]">Send Us a Message</h2>
                    <div>
                      <label htmlFor="contact-name" className="block text-[#b0a090] text-sm font-medium mb-2">Full Name</label>
                      <input
                        id="contact-name"
                        type="text"
                        autoComplete="name"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        required
                        className="w-full min-h-11 rounded-lg border border-[#ded5c8] bg-white px-4 py-3 text-sm text-[#2c2823] placeholder:text-[#645b50] transition-colors focus:outline-none focus:border-[#b41429]"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-phone" className="block text-[#b0a090] text-sm font-medium mb-2">Phone / WhatsApp</label>
                      <input
                        id="contact-phone"
                        type="tel"
                        autoComplete="tel"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        required
                        className="w-full min-h-11 rounded-lg border border-[#ded5c8] bg-white px-4 py-3 text-sm text-[#2c2823] placeholder:text-[#645b50] transition-colors focus:outline-none focus:border-[#b41429]"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-email" className="block text-[#b0a090] text-sm font-medium mb-2">Email (optional)</label>
                      <input
                        id="contact-email"
                        type="email"
                        autoComplete="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="w-full min-h-11 rounded-lg border border-[#ded5c8] bg-white px-4 py-3 text-sm text-[#2c2823] placeholder:text-[#645b50] transition-colors focus:outline-none focus:border-[#b41429]"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-message" className="block text-[#b0a090] text-sm font-medium mb-2">Message</label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        placeholder="I would like to book a consultation or ask about..."
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        maxLength={3000}
                        required
                        className="w-full min-h-11 resize-none rounded-lg border border-[#ded5c8] bg-white px-4 py-3 text-sm text-[#2c2823] placeholder:text-[#645b50] transition-colors focus:outline-none focus:border-[#b41429]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={sending}
                      className="inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-lg bg-[#b41429] px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-[#8e1022] disabled:opacity-70"
                    >
                      <Send className="h-5 w-5" aria-hidden="true" />
                      {sending ? "Sending…" : "Send Message"}
                    </button>
                    <p className="text-center text-xs text-[#78716c]">Messages are sent securely to the salon. See our <Link className="inline-flex min-h-11 items-center underline hover:text-[#ff5263]" href="/privacy">Privacy Policy</Link>.</p>
                    {error && <p role="alert" aria-live="assertive" className="text-center text-sm text-[#f29a7e]">{error}</p>}
                  </form>
                )}
              </div>
            </FadeIn>
          </div>
        </section>
      <section className="page-shell max-w-4xl pb-20 pt-4 sm:pb-24">
        <FadeIn>
          <div className="mb-8 text-center"><span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#b41429]">Quick answers</span><h2 className="mt-3 font-display text-3xl font-bold text-[#2c2823] sm:text-4xl">Frequently asked questions</h2></div>
          <div className="space-y-3">
            {[
              ["Do I need an appointment?", "Walk-ins are welcome when a stylist is available. Booking ahead guarantees your preferred time."],
              ["What should I bring to my appointment?", "Bring a reference photo if you have one, and arrive with clean, product-free hair when possible."],
              ["Can I change or cancel a booking?", "Call the salon as soon as possible so we can help adjust the appointment and offer the time to another guest."],
              ["Do you offer consultations?", "Yes. Use our Style Diagnostic or contact us to discuss your goals before choosing a service."],
            ].map(([question, answer]) => <details key={question} className="group rounded-lg border border-[#ded5c8] bg-white px-5 py-4"><summary className="min-h-11 cursor-pointer list-none font-semibold text-[#2c2823] transition-colors group-open:text-[#b41429]">{question}<span className="float-right text-[#b41429] transition-transform group-open:rotate-45" aria-hidden="true">+</span></summary><p className="mt-3 max-w-2xl text-sm leading-6 text-[#645b50]">
                {question === "Do you offer consultations?" ? (
                  <>Yes. Use our <Link href="/consultation" className="inline-flex min-h-11 items-center text-[#ff5263] underline">Style Diagnostic</Link> or contact us to discuss your goals before choosing a service.</>
                ) : answer}
              </p></details>)}
          </div>
        </FadeIn>
      </section>      </main>
    </PublicPageChrome>
  );
}
