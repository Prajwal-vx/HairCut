"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Pause, Play, Star } from "lucide-react";
import { FadeIn } from "@/components/motion/FadeIn";

const testimonials = [
  { name: "Ramesh K.", rating: 5, text: "Aarav gave me the sharpest fade I have ever had. Been coming every 5 weeks without fail — my Style Streak is at 6 now! The bonus points are a great touch.", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=75" },
  { name: "Sunita R.", rating: 5, text: "Priya is an absolute artist with colour. The balayage she did for my wedding looked stunning in every photo. The salon atmosphere is so warm and welcoming.", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=75" },
  { name: "Dinesh T.", rating: 5, text: "The 35-day reminder is incredibly thoughtful. Never miss a trim now. Love the loyalty streak — just unlocked a free beard trim on my 4th visit!", avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&auto=format&fit=crop&q=75" },
];

export default function HomeTestimonials() {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [reduceMotion, setReduceMotion] = useState(false);
  const regionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(query.matches);
    update();
    query.addEventListener?.("change", update);
    return () => query.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    if (!playing || reduceMotion) return;
    const timer = window.setInterval(() => {
      const region = regionRef.current;
      // Pause while the user is reading, hovering, or keyboard-focused here.
      if (!document.hidden && !region?.matches(":hover") && !region?.contains(document.activeElement)) {
        setActive((current) => (current + 1) % testimonials.length);
      }
    }, 10000);
    return () => window.clearInterval(timer);
  }, [playing, reduceMotion]);

  const select = (index: number) => {
    setActive(index);
    setPlaying(false);
  };

  const testimonial = testimonials[active];

  return (
    <section className="py-24 px-4 max-w-5xl mx-auto" aria-label="Client testimonials">
      <FadeIn className="text-center mb-12">
        <span className="text-[#c5a880] text-xs font-semibold tracking-[0.25em] uppercase">Client Love</span>
        <h2 className="text-4xl font-bold text-white mt-3" style={{ fontFamily: "var(--font-display)" }}>Stories from Birtamode</h2>
      </FadeIn>
      <div ref={regionRef} className="relative min-h-[220px]" aria-roledescription="carousel">
        <AnimatePresence mode="wait">
          <motion.div key={active} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }} className="glass-card rounded-2xl p-6 sm:p-8" aria-live="polite">
            <div className="mb-4 flex gap-1" aria-label={`${testimonial.rating} out of 5 stars`}>
              {Array.from({ length: testimonial.rating }, (_, i) => <Star key={i} className="h-4 w-4 fill-[#c5a880] text-[#c5a880]" aria-hidden="true" />)}
            </div>
            <p className="mb-6 text-lg leading-relaxed italic text-[#d0c8be]">&ldquo;{testimonial.text}&rdquo;</p>
            <div className="flex items-center gap-3">
              <Image src={testimonial.avatar} alt="" width={40} height={40} sizes="40px" quality={70} className="h-10 w-10 rounded-full border-2 border-[#c5a880]/30 object-cover" />
              <div>
                <p className="text-sm font-semibold text-white">{testimonial.name}</p>
                <p className="text-xs text-[#b7aa9c]">Verified Client — Birtamode</p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
        <div className="mt-4 flex items-center justify-center gap-3" role="group" aria-label="Choose a client testimonial">
          {testimonials.map((item, index) => (
            <button
              key={item.name}
              type="button"
              onClick={() => select(index)}
              aria-label={`Show testimonial ${index + 1} from ${item.name}`}
              aria-pressed={index === active}
              className="flex h-11 w-11 items-center justify-center rounded-full"
            >
              <span className={`block h-1.5 rounded-full transition-all ${index === active ? "w-8 bg-[#c5a880]" : "w-2 bg-[#57534e]"}`} />
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPlaying((value) => !value)}
            aria-label={playing ? "Pause testimonial rotation" : "Resume testimonial rotation"}
            aria-pressed={playing}
            className="flex h-11 w-11 items-center justify-center rounded-full text-[#b7aa9c] transition-colors hover:text-[#c5a880]"
          >
            {playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
      </div>
    </section>
  );
}
