/**
 * components/sections/PinnedSection.tsx
 *
 * Wraps a section in a viewport-tall pinned container. On scroll, the section
 * locks to the viewport for `scrollDistance` worth of scroll, then releases.
 * Dispatches `apar:section-pin` (with `{ id, pinned }`) so global chrome
 * (e.g. the Navigation) can step aside while any section is pinned.
 *
 * The wrapper sets `md:h-screen md:flex md:flex-col md:justify-center` so the
 * wrapped section is centered in the viewport while pinned.
 *
 * Skip-list — DO NOT wrap sections that own their own pin/sticky scroll
 * choreography (Hero3D, Services, ParallaxGrid, Process): they manage their
 * own ScrollTrigger setups and double-pinning produces layout chaos.
 */

"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, type ReactNode } from "react";

import { cn } from "@/lib/utils";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export interface PinnedSectionProps {
  /** Unique identifier dispatched in the `apar:section-pin` event. */
  id: string;
  /** Scroll distance for the pin (GSAP `end` value). Default `"+=100%"`. */
  scrollDistance?: string;
  className?: string;
  children: ReactNode;
}

export function PinnedSection({
  id,
  scrollDistance = "+=100%",
  className,
  children,
}: PinnedSectionProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const broadcast = (pinned: boolean) => {
      if (typeof window === "undefined") return;
      window.dispatchEvent(
        new CustomEvent("apar:section-pin", { detail: { id, pinned } }),
      );
    };

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      if (reduced) return;
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: scrollDistance,
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onEnter: () => broadcast(true),
        onEnterBack: () => broadcast(true),
        onLeave: () => broadcast(false),
        onLeaveBack: () => broadcast(false),
      });
      return () => {
        broadcast(false);
        st.kill();
      };
    });

    return () => {
      broadcast(false);
      mm.revert();
    };
  }, [id, scrollDistance]);

  return (
    <div
      ref={ref}
      data-pinned-section={id}
      className={cn("md:min-h-screen md:flex md:flex-col md:justify-center", className)}
    >
      {children}
    </div>
  );
}
