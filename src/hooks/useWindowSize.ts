/**
 * hooks/useWindowSize.ts
 *
 * Window-size hook with rAF throttling and breakpoint helpers.
 *
 * SSR-safe: returns `{ width: 0, height: 0, ... }` on the server, then updates
 * on first client effect. Components that need stable layout pre-hydration
 * should branch on `isReady`.
 *
 * Why rAF throttling? `resize` fires on every pixel; without throttling, you
 * can recompute layout 100+ times during a window drag. rAF gives a clean
 * once-per-frame cadence that aligns with the browser's render cycle.
 */

"use client";

import { useEffect, useState } from "react";

/** Tailwind-aligned breakpoints. Override via `BREAKPOINTS_OVERRIDE` if needed. */
export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  "2xl": 1536,
} as const;

export type Breakpoint = keyof typeof BREAKPOINTS;

export interface WindowSize {
  width: number;
  height: number;
  /** Convenience flag — width < 768. */
  isMobile: boolean;
  /** 768 ≤ width < 1024. */
  isTablet: boolean;
  /** width ≥ 1024. */
  isDesktop: boolean;
  /** `(orientation: portrait)`. */
  isPortrait: boolean;
  /** True after the first client measurement. */
  isReady: boolean;
}

function measure(): WindowSize {
  if (typeof window === "undefined") {
    return {
      width: 0,
      height: 0,
      isMobile: false,
      isTablet: false,
      isDesktop: true,
      isPortrait: false,
      isReady: false,
    };
  }
  const width = window.innerWidth;
  const height = window.innerHeight;
  return {
    width,
    height,
    isMobile: width < BREAKPOINTS.md,
    isTablet: width >= BREAKPOINTS.md && width < BREAKPOINTS.lg,
    isDesktop: width >= BREAKPOINTS.lg,
    isPortrait: height > width,
    isReady: true,
  };
}

/**
 * Returns the current window size and convenience flags.
 *
 * @example
 *   const { isMobile, width } = useWindowSize();
 *   const tubeCount = isMobile ? 4 : 6;
 */
export function useWindowSize(): WindowSize {
  const [size, setSize] = useState<WindowSize>(() => measure());

  useEffect(() => {
    // Sync once on mount in case the SSR snapshot was a placeholder.
    setSize(measure());

    let rafId = 0;
    const onResize = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        setSize(measure());
      });
    };

    window.addEventListener("resize", onResize, { passive: true });
    // `orientationchange` is more reliable than `resize` on iOS Safari rotate.
    window.addEventListener("orientationchange", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return size;
}

/**
 * Boolean media-query subscription. Convenience wrapper around `matchMedia`.
 *
 * @example
 *   const isWide = useMediaQuery("(min-width: 1024px)");
 *   const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    // Sync once for SSR-mismatch safety.
    setMatches(mql.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);

  return matches;
}

/**
 * True when the user prefers reduced motion. Updates live.
 *
 * @example
 *   const reduceMotion = usePrefersReducedMotion();
 *   if (reduceMotion) return <StaticHero />;
 */
export function usePrefersReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

/**
 * True at or above a named breakpoint.
 *
 * @example
 *   const isLg = useBreakpoint("lg");
 */
export function useBreakpoint(bp: Breakpoint): boolean {
  return useMediaQuery(`(min-width: ${BREAKPOINTS[bp]}px)`);
}
