/**
 * src/hooks/useWorkItemAnimation.ts
 *
 * Staggered 3D entrance for a list of work-item cards, plus hover scale.
 * Items animate as they scroll into view.
 */

"use client";

import { gsap } from "gsap";
import { useCallback, useEffect, useRef } from "react";

import { animateWorkItem } from "@/lib/gsap-animations";
import { registerPlugins } from "@/utilities/scrollTrigger-config";

export interface UseWorkItemAnimationOptions {
  stagger?: number;
  duration?: number;
  hoverScale?: number;
  disabled?: boolean;
}

export interface UseWorkItemAnimationResult {
  containerRef: React.RefObject<HTMLElement | null>;
  registerItem: (index: number, el: HTMLElement | null) => void;
}

interface ItemEntry {
  el: HTMLElement;
  cleanup: (() => void) | null;
}

export function useWorkItemAnimation(
  opts?: UseWorkItemAnimationOptions,
): UseWorkItemAnimationResult {
  const { stagger = 0.15, duration = 0.9, hoverScale = 1.05, disabled = false } = opts ?? {};

  const containerRef = useRef<HTMLElement | null>(null);
  const itemsRef = useRef<Array<ItemEntry | undefined>>([]);

  const registerItem = useCallback((index: number, el: HTMLElement | null) => {
    if (!el) {
      const entry = itemsRef.current[index];
      if (entry?.cleanup) entry.cleanup();
      itemsRef.current[index] = undefined;
      return;
    }
    itemsRef.current[index] = { el, cleanup: null };
  }, []);

  useEffect(() => {
    if (disabled) return;
    if (typeof window === "undefined") return;
    registerPlugins();

    const entries = itemsRef.current.filter(
      (e): e is ItemEntry => e !== undefined,
    );

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      entries.forEach((e) => gsap.set(e.el, { clearProps: "all" }));
      return;
    }

    entries.forEach((entry, i) => {
      entry.cleanup = animateWorkItem({
        item: entry.el,
        delay: i * stagger,
        duration,
      });
    });

    const hoverCleanups: Array<() => void> = [];
    entries.forEach((entry) => {
      const onEnter = () =>
        gsap.to(entry.el, { scale: hoverScale, duration: 0.4, ease: "expo.out" });
      const onLeave = () =>
        gsap.to(entry.el, { scale: 1, duration: 0.4, ease: "expo.out" });
      entry.el.addEventListener("pointerenter", onEnter);
      entry.el.addEventListener("pointerleave", onLeave);
      hoverCleanups.push(() => {
        entry.el.removeEventListener("pointerenter", onEnter);
        entry.el.removeEventListener("pointerleave", onLeave);
      });
    });

    return () => {
      entries.forEach((e) => e.cleanup?.());
      hoverCleanups.forEach((fn) => fn());
    };
  }, [stagger, duration, hoverScale, disabled]);

  return { containerRef, registerItem };
}
