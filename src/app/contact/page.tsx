"use client";
import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Clock, Phone, Send, CheckCircle, Mail } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import MobileBookBar from "@/components/layout/MobileBookBar";
import { FadeIn } from "@/components/motion/FadeIn";
import { salonBrand, salonHours } from "@/lib/branding";
import Link from "next/link";
import { CopyButton } from "@/components/ui/CopyButton";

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
    <>
      <Navbar />
      <MobileBookBar />
      <main className="min-h-screen pb-24 lg:pb-0">
        <section className="relative pt-32 pb-20 px-4">
          <div className="absolute inset-0 bg-gradient-to-b from-[#1a1816] to-[#0d0c0b]" />
          <div className="relative z-10 max-w-4xl mx-auto text-center">
            <FadeIn>
              <span className="text-[#c5a880] text-xs font-semibold tracking-[0.25em] uppercase">Get In Touch</span>
              <h1 className="text-5xl sm:text-6xl font-bold text-white mt-4 mb-6" style={{ fontFamily: "var(--font-display)" }}>
                Visit Us or Send a Message
              </h1>
              <p className="text-[#78716c] text-lg max-w-xl mx-auto">
                We are located at Ratan Complex, Bhadrapur Bus Stand, Birtamode. Walk in anytime or book online for guaranteed time.
              </p>
            </FadeIn>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 pb-24">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Contact Info */}
            <FadeIn direction="right">
              <div className="space-y-6">
                <div className="glass-card rounded-2xl p-6">
                  <div className="flex gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#c5a880]/10 border border-[#c5a880]/20 flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-5 h-5 text-[#c5a880]" />
                    </div>
                    <div>
                      <h2 className="text-white font-semibold mb-1">Location</h2>
                      <p className="text-[#78716c] text-sm leading-relaxed">
                        Ratan Complex, Bhadrapur Bus Stand<br />
                        Birtamode, Jhapa, Nepal
                      </p>
                      <a href={salonBrand.mapUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-11 items-center text-xs text-[#c5a880] hover:underline">
                        Open in Google Maps →
                      </a>
                    </div>
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-6">
                  <div className="flex gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#c5a880]/10 border border-[#c5a880]/20 flex items-center justify-center flex-shrink-0">
                      <Clock className="w-5 h-5 text-[#c5a880]" />
                    </div>
                    <div>
                      <h2 className="text-white font-semibold mb-2">Opening Hours</h2>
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

                <div className="glass-card rounded-2xl p-6">
                  <div className="flex gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#c5a880]/10 border border-[#c5a880]/20 flex items-center justify-center flex-shrink-0">
                      <Phone className="w-5 h-5 text-[#c5a880]" />
                    </div>
                    <div>
                      <h2 className="text-white font-semibold mb-1">Phone / WhatsApp</h2>
                      <div className="flex flex-wrap items-center gap-3"><a href={`tel:${salonBrand.phone}`} className="text-[#c5a880] hover:underline">{salonBrand.phoneDisplay}</a><CopyButton value={salonBrand.phone} label="Copy number" /></div>
                      <p className="text-[#78716c] text-xs mt-1">Direct inquiries, wedding party packages, or corporate bookings.</p>
                      {salonBrand.contactEmail && <a href={`mailto:${salonBrand.contactEmail}`} className="mt-2 inline-flex items-center gap-2 text-sm text-[#c5a880] hover:underline"><Mail className="h-4 w-4" />{salonBrand.contactEmail}</a>}
                    </div>
                  </div>
                </div>

                {/* Map Card */}
                <div className="glass-card rounded-2xl p-6">
                  <h2 className="text-white font-semibold mb-3 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#c5a880]" /> Directions
                  </h2>
                  <div className="w-full h-48 bg-[#141312] rounded-xl flex flex-col items-center justify-center border border-[#2e2b26] p-4 text-center">
                    <p className="text-white font-bold mb-1">Uptown Hair Salon</p>
                    <p className="text-[#78716c] text-xs mb-3">Ratan Complex, Bhadrapur Bus Stand, Birtamode, Jhapa, Nepal</p>
                    <a
                      href={salonBrand.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center rounded-lg bg-[#c5a880] px-4 py-2 text-xs font-bold text-[#141312] transition-colors hover:bg-[#d4b898]"
                    >
                      Get Directions via Google Maps
                    </a>
                  </div>
                </div>
              </div>
            </FadeIn>

            {/* Contact Form */}
            <FadeIn direction="left" delay={0.2}>
              <div className="glass-card rounded-2xl p-8">
                {sent ? (
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-12">
                    <CheckCircle className="w-16 h-16 text-[#c5a880] mx-auto mb-4" />
                    <h2 ref={successHeadingRef} tabIndex={-1} className="text-white text-2xl font-bold mb-2 outline-none" style={{ fontFamily: "var(--font-display)" }}>Message sent</h2>
                    <p role="status" aria-live="polite" className="text-[#b7aa9c]">Thank you for contacting us. The salon will get back to you soon.</p>
                    <button type="button" onClick={() => setSent(false)} className="mt-6 inline-flex min-h-11 items-center text-sm text-[#c5a880] hover:underline">Send another message</button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} aria-busy={sending} className="space-y-5">
                    <h2 className="text-2xl font-bold text-white mb-6" style={{ fontFamily: "var(--font-display)" }}>Send Us a Message</h2>
                    <div>
                      <label htmlFor="contact-name" className="block text-[#b0a090] text-sm font-medium mb-2">Full Name</label>
                      <input
                        id="contact-name"
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        required
                        className="w-full bg-[#141312] border border-[#2e2b26] rounded-xl py-3 px-4 text-[#e0d8cd] placeholder-[#4a4540] focus:outline-none focus:border-[#c5a880] text-sm transition-colors"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-phone" className="block text-[#b0a090] text-sm font-medium mb-2">Phone / WhatsApp</label>
                      <input
                        id="contact-phone"
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        required
                        className="w-full bg-[#141312] border border-[#2e2b26] rounded-xl py-3 px-4 text-[#e0d8cd] placeholder-[#4a4540] focus:outline-none focus:border-[#c5a880] text-sm transition-colors"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-email" className="block text-[#b0a090] text-sm font-medium mb-2">Email (optional)</label>
                      <input
                        id="contact-email"
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="w-full bg-[#141312] border border-[#2e2b26] rounded-xl py-3 px-4 text-[#e0d8cd] placeholder-[#4a4540] focus:outline-none focus:border-[#c5a880] text-sm transition-colors"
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
                        required
                        className="w-full bg-[#141312] border border-[#2e2b26] rounded-xl py-3 px-4 text-[#e0d8cd] placeholder-[#4a4540] focus:outline-none focus:border-[#c5a880] text-sm transition-colors resize-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={sending}
                      className="w-full flex items-center justify-center gap-3 bg-[#c5a880] hover:bg-[#d4b898] text-[#141312] py-4 rounded-xl font-bold text-base transition-all disabled:opacity-70"
                    >
                      <Send className="w-5 h-5" />
                      {sending ? "Sending..." : "Send Message"}
                    </button>
                    <p className="text-center text-xs text-[#78716c]">Messages are sent securely to the salon. See our <Link className="underline hover:text-[#c5a880]" href="/privacy">Privacy Policy</Link>.</p>
                    {error && <p role="alert" aria-live="assertive" className="text-center text-sm text-[#f29a7e]">{error}</p>}
                  </form>
                )}
              </div>
            </FadeIn>
          </div>
        </section>
      <section className="max-w-4xl mx-auto px-4 pb-24">
        <FadeIn>
          <div className="mb-8 text-center"><span className="text-[#c5a880] text-xs font-semibold tracking-[0.25em] uppercase">Quick answers</span><h2 className="mt-3 text-4xl font-bold text-white" style={{ fontFamily: "var(--font-display)" }}>Frequently asked questions</h2></div>
          <div className="space-y-3">
            {[
              ["Do I need an appointment?", "Walk-ins are welcome when a stylist is available. Booking ahead guarantees your preferred time."],
              ["What should I bring to my appointment?", "Bring a reference photo if you have one, and arrive with clean, product-free hair when possible."],
              ["Can I change or cancel a booking?", "Call the salon as soon as possible so we can help adjust the appointment and offer the time to another guest."],
              ["Do you offer consultations?", "Yes. Use our Style Diagnostic or contact us to discuss your goals before choosing a service."],
            ].map(([question, answer]) => <details key={question} className="group rounded-2xl border border-[#2e2b26] bg-[#141312] px-5 py-4"><summary className="cursor-pointer list-none font-semibold text-white transition-colors group-open:text-[#c5a880]">{question}<span className="float-right text-[#c5a880] transition-transform group-open:rotate-45">+</span></summary><p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#a8a29e]">
                {question === "Do you offer consultations?" ? (
                  <>Yes. Use our <Link href="/consultation" className="text-[#c5a880] underline">Style Diagnostic</Link> or contact us to discuss your goals before choosing a service.</>
                ) : answer}
              </p></details>)}
          </div>
        </FadeIn>
      </section>      </main>
      <Footer />
    </>
  );
}
