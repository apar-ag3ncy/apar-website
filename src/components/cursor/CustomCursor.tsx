/**
 * components/cursor/CustomCursor.tsx
 *
 * Lusion-style cursor: a small dot that tracks the mouse precisely, plus a
 * larger ring that lerps behind it. The ring scales and inverts when the
 * pointer crosses an interactive surface (`a`, `button`, `[data-cursor]`).
 *
 * Mounted once globally inside Layout.tsx. Self-disables on touch / coarse
 * pointers and when `prefers-reduced-motion: reduce` is set.
 */

"use client";

import { useEffect, useRef } from "react";

import { lerp, prefersReducedMotion } from "@/lib/animations";

const INTERACTIVE_SELECTOR =
  "a, button, [role=button], input, textarea, select, label, summary, [data-cursor=hover]";

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (prefersReducedMotion()) return;
    // Skip on touch / coarse pointer devices.
    if (window.matchMedia("(hover: none), (pointer: coarse)").matches) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    // Hide the native cursor while ours is active.
    const prevBodyCursor = document.body.style.cursor;
    document.body.style.cursor = "none";
    const styleEl = document.createElement("style");
    styleEl.setAttribute("data-custom-cursor", "");
    styleEl.textContent = `*, *::before, *::after { cursor: none !important; }`;
    document.head.appendChild(styleEl);

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let visible = false;

    let labelText = "";
    let isHover = false;

    const onMove = (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!visible) {
        visible = true;
        dot.style.opacity = "1";
        ring.style.opacity = "1";
      }
    };

    const onOver = (e: PointerEvent) => {
      const target = e.target as Element | null;
      if (!target) return;
      const interactive = target.closest(INTERACTIVE_SELECTOR);
      const nextLabel =
        (interactive instanceof HTMLElement && interactive.dataset.cursorLabel) || "";
      const nextHover = !!interactive;
      if (nextHover !== isHover || nextLabel !== labelText) {
        isHover = nextHover;
        labelText = nextLabel;
        ring.dataset.hover = isHover ? "true" : "false";
        ring.dataset.label = labelText ? "true" : "false";
        ring.textContent = labelText;
      }
    };

    const onLeave = () => {
      visible = false;
      dot.style.opacity = "0";
      ring.style.opacity = "0";
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    document.addEventListener("mouseleave", onLeave);

    let rafId = 0;
    const tick = () => {
      ringX = lerp(ringX, mouseX, 0.18);
      ringY = lerp(ringY, mouseY, 0.18);
      // translate3d for compositor; sub-pixel for the ring.
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("mouseleave", onLeave);
      document.body.style.cursor = prevBodyCursor;
      styleEl.remove();
    };
  }, []);

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[9998] hidden h-10 w-10 items-center justify-center rounded-full border border-[#0A0A0B] text-[10px] font-medium uppercase tracking-[0.14em] text-[#0A0A0B] opacity-0 mix-blend-difference md:flex"
        style={{
          transition:
            "width 320ms cubic-bezier(0.16,1,0.3,1), height 320ms cubic-bezier(0.16,1,0.3,1), background-color 220ms ease, color 220ms ease, border-color 220ms ease, opacity 200ms ease",
          willChange: "transform, width, height",
          borderColor: "#ffffff",
          color: "#ffffff",
        }}
        data-hover="false"
        data-label="false"
      />
      <div
        ref={dotRef}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[9999] hidden h-1.5 w-1.5 rounded-full bg-white opacity-0 mix-blend-difference md:block"
        style={{ willChange: "transform", transition: "opacity 200ms ease" }}
      />
      <style jsx global>{`
        /* Ring hover state — grow and switch to a soft inverted disc.
           We rely on mix-blend-difference for the contrast inversion. */
        [data-custom-cursor-ring][data-hover="true"],
        [data-hover="true"][data-label="false"] {
          width: 4.5rem;
          height: 4.5rem;
          background-color: #ffffff;
        }
        [data-hover="true"][data-label="true"] {
          width: 6rem;
          height: 6rem;
          background-color: #ffffff;
          color: #0a0a0b;
        }
      `}</style>
    </>
  );
}
