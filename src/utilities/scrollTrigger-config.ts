/**
 * src/utilities/scrollTrigger-config.ts
 *
 * Single source of truth for GSAP plugin registration + ScrollTrigger config.
 *
 * Usage:
 *   import { registerPlugins, SCROLL_TRIGGER_DEFAULTS } from "@/utilities/scrollTrigger-config";
 *   registerPlugins();  // safe to call multiple times — idempotent
 */

"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Observer } from "gsap/Observer";

let registered = false;
export function registerPlugins(): void {
  if (registered) return;
  if (typeof window === "undefined") return;
  gsap.registerPlugin(ScrollTrigger, Observer);
  gsap.ticker.lagSmoothing(0);
  registered = true;
}

export const SCROLL_TRIGGER_DEFAULTS = {
  scrub: 1.2,
  invalidateOnRefresh: true,
  anticipatePin: 1,
} as const;

export const MOBILE_PROFILE = {
  scrub: true as const,
  fastScrollEnd: true,
  preventOverlaps: true,
} as const;

export function isCoarsePointer(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(pointer: coarse)").matches;
}

let refreshRafId = 0;
export function refreshScrollTrigger(): void {
  if (refreshRafId) cancelAnimationFrame(refreshRafId);
  refreshRafId = requestAnimationFrame(() => {
    refreshRafId = 0;
    ScrollTrigger.refresh();
  });
}

export function wireLenisToScrollTrigger(
  lenis: { on: (e: "scroll", cb: () => void) => void },
): void {
  registerPlugins();
  lenis.on("scroll", () => ScrollTrigger.update());
}

export function scrollTriggerConfig() {
  return isCoarsePointer()
    ? { ...SCROLL_TRIGGER_DEFAULTS, ...MOBILE_PROFILE }
    : SCROLL_TRIGGER_DEFAULTS;
}
