/**
 * hooks/useScrollAnimation.ts
 *
 * IntersectionObserver-based scroll trigger.
 *
 * Returns a ref + a `state` object describing whether the element is in view,
 * whether it has been seen at least once this session, and the intersection
 * ratio. The shape is deliberately a superset of what Framer Motion's
 * `useInView` gives you, so you can drive both Framer Motion variants and
 * imperative animations (e.g., counters) from the same hook.
 *
 * Why not just use Framer Motion's `useInView`?
 *   - This hook returns `ratio`, useful for scroll-bound (scrub-style) animations.
 *   - It does not require Framer Motion as a peer dep — works for any consumer.
 *   - It honors `prefers-reduced-motion` by treating the element as immediately
 *     in-view (so reveals "snap" rather than animate).
 *
 * SSR-safe: the hook returns the static initial state on the server and reconciles
 * on the client without warnings.
 */

"use client";

import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";

export interface ScrollAnimationState {
  /** True the moment the element crosses the trigger threshold. */
  isInView: boolean;
  /** True once the element has been in view at least once this session. */
  hasBeenInView: boolean;
  /** Latest IntersectionObserver entry ratio (0–1). */
  ratio: number;
  /** True when the element has not yet rendered (initial state). */
  isPending: boolean;
}

export interface UseScrollAnimationOptions {
  /**
   * IntersectionObserver `threshold`. Default `0` (any pixel visible).
   * Pass an array for fine-grained `ratio` updates (e.g., for scrub-style anims).
   */
  threshold?: number | number[];
  /** IntersectionObserver `rootMargin`. Default `"0px 0px -15% 0px"`. */
  rootMargin?: string;
  /** IntersectionObserver `root`. Default `null` (viewport). */
  root?: Element | Document | null;
  /**
   * If true, the hook stops observing once the element first becomes in-view.
   * Best for one-shot reveals. Default `true`.
   */
  once?: boolean;
  /**
   * If true, treats the element as immediately in-view on `prefers-reduced-motion: reduce`.
   * Default `true`.
   */
  bypassWhenReducedMotion?: boolean;
  /**
   * If true, the hook is disabled (the element is reported as "always in view").
   * Useful for testing or for opting out per-instance. Default `false`.
   */
  disabled?: boolean;
}

const INITIAL_STATE: ScrollAnimationState = {
  isInView: false,
  hasBeenInView: false,
  ratio: 0,
  isPending: true,
};

/**
 * Observe an element's visibility relative to the viewport.
 *
 * @example
 *   const { ref, isInView, hasBeenInView } = useScrollAnimation();
 *   return (
 *     <motion.div
 *       ref={ref}
 *       initial="hidden"
 *       animate={isInView ? "show" : "hidden"}
 *       variants={fadeIn()}
 *     />
 *   );
 *
 * @example Scrub-style animation
 *   const { ref, ratio } = useScrollAnimation({ threshold: Array.from({ length: 21 }, (_, i) => i / 20) });
 *   return <div ref={ref} style={{ opacity: ratio }} />;
 */
export function useScrollAnimation<T extends HTMLElement = HTMLDivElement>(
  options?: UseScrollAnimationOptions,
): { ref: RefObject<T | null>; state: ScrollAnimationState } & ScrollAnimationState {
  const {
    threshold = 0,
    rootMargin = "0px 0px -15% 0px",
    root = null,
    once = true,
    bypassWhenReducedMotion = true,
    disabled = false,
  } = options ?? {};

  const ref = useRef<T | null>(null);
  const [state, setState] = useState<ScrollAnimationState>(INITIAL_STATE);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    // Disabled: report always in view.
    if (disabled) {
      setState({ isInView: true, hasBeenInView: true, ratio: 1, isPending: false });
      return;
    }

    // Reduced motion bypass: skip animation entirely.
    if (
      bypassWhenReducedMotion &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setState({ isInView: true, hasBeenInView: true, ratio: 1, isPending: false });
      return;
    }

    // Older browsers: gracefully fall back to "always in view".
    if (typeof IntersectionObserver === "undefined") {
      setState({ isInView: true, hasBeenInView: true, ratio: 1, isPending: false });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setState((prev) => {
          const nextIsInView = entry.isIntersecting;
          const nextHasBeenInView = prev.hasBeenInView || nextIsInView;
          return {
            isInView: nextIsInView,
            hasBeenInView: nextHasBeenInView,
            ratio: entry.intersectionRatio,
            isPending: false,
          };
        });

        if (once && entry.isIntersecting) {
          observer.disconnect();
        }
      },
      { threshold, rootMargin, root: root as Element | null },
    );

    observer.observe(element);
    return () => observer.disconnect();
    // Re-create the observer if any of these change. `threshold` is a primitive
    // or array; React treats array identity as unstable, so consumers should
    // memoize if they pass an array.
  }, [threshold, rootMargin, root, once, bypassWhenReducedMotion, disabled]);

  return { ref, state, ...state };
}
