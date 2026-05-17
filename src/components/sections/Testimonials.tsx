/**
 * components/sections/Testimonials.tsx
 *
 * Draggable testimonial carousel. Each card is a quote with attribution. The
 * track is a flex row; we drag with the pointer and snap to the nearest card
 * on release. Magnetic prev/next buttons control navigation explicitly.
 *
 * The drag uses pointer events + a small velocity decay rAF loop — no
 * external drag lib needed, framer-motion stays for the entry reveal only.
 */

"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { Magnetic } from "@/components/cursor/Magnetic";
import { WordReveal } from "@/components/animations/WordReveal";
import { BlurFade } from "@/components/magicui/blur-fade";
import { Container } from "@/components/ui/Container";
import { clamp, lerp, prefersReducedMotion } from "@/lib/animations";
import { cn } from "@/lib/utils";

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  company?: string;
}

export interface TestimonialsProps {
  eyebrow?: string;
  heading?: string;
  items?: Testimonial[];
}

const DEFAULT_ITEMS: Testimonial[] = [
  {
    quote:
      "They didn't pitch us an agency rollout. They paged in, asked the right three questions, and shipped a brand we still ship with two years later.",
    name: "Maya Okafor",
    role: "Head of Product",
    company: "Northway",
  },
  {
    quote:
      "Most studios deliver a deck. Apar delivered the codebase, the design system, and the operating doc for how to keep it alive.",
    name: "Daniel Reyes",
    role: "Founder",
    company: "Sequoia Labs",
  },
  {
    quote:
      "Two-week sprints sounded aggressive on the call. By week three we'd shipped more than the previous agency did in six months.",
    name: "Priya Iyer",
    role: "VP Marketing",
    company: "Helio",
  },
  {
    quote:
      "They treat AI like a craft, not a feature flag. Our assistant ships answers our users actually trust — that's the whole game.",
    name: "Linnea Holm",
    role: "CTO",
    company: "Korrekt",
  },
];

export function Testimonials({
  eyebrow = "Clients",
  heading = "What partners\nsay.",
  items = DEFAULT_ITEMS,
}: TestimonialsProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  // Drag state.
  const drag = useRef({
    startX: 0,
    startOffset: 0,
    offset: 0,
    target: 0,
    dragging: false,
    pointerId: -1,
    velocity: 0,
    last: 0,
    lastT: 0,
  });
  // CSS pixel offset applied to the track. Animated via rAF lerp toward target.
  const setTransform = useCallback((px: number) => {
    if (trackRef.current) {
      trackRef.current.style.transform = `translate3d(${px}px, 0, 0)`;
    }
  }, []);

  const cardWidth = useCallback(() => {
    const wrap = wrapRef.current;
    if (!wrap) return 0;
    // Each card occupies viewport width minus gutters (set via CSS below).
    const sample = wrap.querySelector<HTMLElement>("[data-card]");
    return sample ? sample.offsetWidth + 24 : 0;
  }, []);

  const snapToIndex = useCallback(
    (next: number) => {
      const w = cardWidth();
      const max = items.length - 1;
      const clamped = clamp(next, 0, max);
      setIndex(clamped);
      drag.current.target = -clamped * w;
    },
    [cardWidth, items.length],
  );

  // rAF animation loop. Lerps offset toward target.
  useEffect(() => {
    if (typeof window === "undefined") return;
    let rafId = 0;
    const tick = () => {
      drag.current.offset = lerp(drag.current.offset, drag.current.target, 0.15);
      setTransform(drag.current.offset);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [setTransform]);

  // Resync target to current index on resize.
  useEffect(() => {
    const onResize = () => {
      const w = cardWidth();
      drag.current.target = -index * w;
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [cardWidth, index]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion()) return;
    const el = trackRef.current;
    if (!el) return;
    el.setPointerCapture(e.pointerId);
    drag.current.startX = e.clientX;
    drag.current.startOffset = drag.current.offset;
    drag.current.dragging = true;
    drag.current.pointerId = e.pointerId;
    drag.current.last = e.clientX;
    drag.current.lastT = performance.now();
    drag.current.velocity = 0;
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current.dragging) return;
    const dx = e.clientX - drag.current.startX;
    drag.current.target = drag.current.startOffset + dx;
    // velocity in px/ms
    const now = performance.now();
    const dt = Math.max(1, now - drag.current.lastT);
    drag.current.velocity = (e.clientX - drag.current.last) / dt;
    drag.current.last = e.clientX;
    drag.current.lastT = now;
  };

  const onPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current.dragging) return;
    drag.current.dragging = false;
    try {
      trackRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      // Pointer capture release races on some browsers; ignore.
    }
    const w = cardWidth();
    if (!w) return;
    // Project a settle position using velocity * decay, then snap to nearest.
    const projected = drag.current.target + drag.current.velocity * 220;
    const next = Math.round(-projected / w);
    snapToIndex(next);
  };

  const go = (dir: -1 | 1) => snapToIndex(index + dir);

  return (
    <section
      id="testimonials"
      className="relative py-16 md:py-24 lg:py-28 overflow-hidden"
      style={{ background: "#FAF7F2", color: "#1A0F08" }}
      aria-labelledby="testimonials-heading"
    >
      <Container size="7xl">
        <div className="md:grid md:grid-cols-12 md:gap-8 mb-12 md:mb-16 items-end">
          <div className="md:col-span-5">
            <BlurFade>
              <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">{eyebrow}</p>
            </BlurFade>
          </div>
          <div className="md:col-span-7 mt-4 md:mt-0 flex items-end justify-between gap-8">
            <WordReveal
              text={heading}
              as="h2"
              id="testimonials-heading"
              delay={0.05}
              stagger={0.05}
              className="font-semibold tracking-[-0.01em] leading-[1.05] text-[clamp(2.25rem,5vw,3.5rem)] text-[#0A0A0B]"
            />
            {/* Arrows */}
            <div className="hidden md:flex items-center gap-3 flex-shrink-0">
              <Magnetic strength={10} radius={50}>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous testimonial"
                  data-cursor-label="Prev"
                  className={cn(
                    "inline-flex h-12 w-12 items-center justify-center rounded-full border border-neutral-200",
                    "transition-colors hover:border-[#0A0A0B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B35] focus-visible:ring-offset-2",
                    index === 0 && "opacity-40",
                  )}
                  disabled={index === 0}
                >
                  ←
                </button>
              </Magnetic>
              <Magnetic strength={10} radius={50}>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next testimonial"
                  data-cursor-label="Next"
                  className={cn(
                    "inline-flex h-12 w-12 items-center justify-center rounded-full border border-neutral-200",
                    "transition-colors hover:border-[#0A0A0B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B35] focus-visible:ring-offset-2",
                    index === items.length - 1 && "opacity-40",
                  )}
                  disabled={index === items.length - 1}
                >
                  →
                </button>
              </Magnetic>
            </div>
          </div>
        </div>
      </Container>

      {/* Drag track — bleeds outside the container to show the next card peeking. */}
      <div ref={wrapRef} className="relative overflow-hidden">
        <div
          ref={trackRef}
          className="flex gap-6 px-6 md:pl-[max(2rem,calc((100vw-80rem)/2+2rem))] pr-6 select-none touch-pan-y"
          style={{ cursor: "grab" }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
        >
          {items.map((t, i) => (
            <TestimonialCard
              key={i}
              item={t}
              active={i === index}
            />
          ))}
        </div>
      </div>

      {/* Pagination dots */}
      <Container size="7xl" className="mt-10">
        <div className="flex justify-center gap-2">
          {items.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Go to testimonial ${i + 1}`}
              onClick={() => snapToIndex(i)}
              className={cn(
                "h-1.5 rounded-full transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                i === index ? "w-8 bg-[#0A0A0B]" : "w-1.5 bg-neutral-300",
              )}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}

function TestimonialCard({ item, active }: { item: Testimonial; active: boolean }) {
  return (
    <article
      data-card
      className={cn(
        "shrink-0 w-[85vw] md:w-[42rem] lg:w-[48rem]",
        "rounded-3xl border border-neutral-200 bg-white p-8 md:p-12",
        "transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
        active ? "opacity-100" : "opacity-60 scale-[0.97]",
      )}
    >
      <p className="text-2xl md:text-3xl lg:text-4xl font-medium leading-[1.25] tracking-tight text-[#0A0A0B] max-w-[40ch]">
        <span className="text-[#FF6B35]">&ldquo;</span>
        {item.quote}
        <span className="text-[#FF6B35]">&rdquo;</span>
      </p>
      <footer className="mt-8 flex items-center gap-4">
        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[#FF6B35] to-[#FFB088]" aria-hidden />
        <div>
          <div className="font-medium text-[#0A0A0B]">{item.name}</div>
          <div className="text-sm text-neutral-500">
            {item.role}
            {item.company && ` · ${item.company}`}
          </div>
        </div>
      </footer>
    </article>
  );
}
