/**
 * src/lib/gsap-animations.ts
 *
 * Pure GSAP timeline builders for the horizontal portfolio.
 */

import { gsap } from "gsap";

import {
  registerPlugins,
  scrollTriggerConfig,
} from "@/utilities/scrollTrigger-config";

/* =========================================================================
 * setupHorizontalScroll
 * =======================================================================*/

export interface HorizontalScrollOptions {
  wrapper: HTMLElement;
  track: HTMLElement;
  onPanelChange?: (index: number) => void;
  onComplete?: () => void;
  changeThreshold?: number;
  scrub?: number | boolean;
}

export function setupHorizontalScroll(opts: HorizontalScrollOptions): () => void {
  registerPlugins();

  const { wrapper, track, onPanelChange, onComplete, changeThreshold = 0.85 } = opts;
  const config = scrollTriggerConfig();
  const scrub = opts.scrub ?? config.scrub;

  const getDistance = () => track.scrollWidth - window.innerWidth;
  const panelCount = track.children.length;

  const tween = gsap.to(track, {
    x: () => -getDistance(),
    ease: "none",
    scrollTrigger: {
      trigger: wrapper,
      start: "top top",
      end: () => `+=${getDistance()}`,
      pin: true,
      anticipatePin: 1,
      scrub,
      invalidateOnRefresh: true,
      onUpdate(self) {
        if (panelCount <= 1) return;
        const segmentSize = 1 / panelCount;
        const segment = Math.min(
          panelCount - 1,
          Math.floor(self.progress / segmentSize),
        );
        const within = (self.progress - segment * segmentSize) / segmentSize;
        if (within >= changeThreshold) {
          onPanelChange?.(Math.min(segment + 1, panelCount - 1));
        } else {
          onPanelChange?.(segment);
        }
      },
      onLeave() {
        onComplete?.();
      },
    },
  });

  return () => {
    tween.scrollTrigger?.kill();
    tween.kill();
    gsap.set(track, { clearProps: "transform" });
  };
}

/* =========================================================================
 * createClientTransition
 * =======================================================================*/

export interface ClientTransitionOptions {
  from: HTMLElement;
  to: HTMLElement;
  duration?: number;
  overlay?: HTMLElement | null;
}

export function createClientTransition(
  opts: ClientTransitionOptions,
): gsap.core.Timeline {
  registerPlugins();
  const { from, to, duration = 0.9, overlay } = opts;

  const tl = gsap.timeline();

  if (overlay) {
    tl.set(overlay, { autoAlpha: 1, clipPath: "inset(100% 0 0 0)" }, 0)
      .to(overlay, { clipPath: "inset(0% 0 0 0)", duration: duration / 2, ease: "expo.inOut" }, 0)
      .to(overlay, { clipPath: "inset(0% 0 100% 0)", duration: duration / 2, ease: "expo.inOut" }, duration / 2 + 0.04)
      .set(overlay, { autoAlpha: 0 });
  }

  tl.to(from, { opacity: 0.6, scale: 0.98, duration: duration / 2, ease: "power3.in" }, 0)
    .fromTo(
      to,
      { opacity: 0, scale: 1.02 },
      { opacity: 1, scale: 1, duration: duration / 2, ease: "expo.out" },
      duration / 2,
    );

  return tl;
}

/* =========================================================================
 * animateWorkItem
 * =======================================================================*/

export interface WorkItemAnimationOptions {
  item: HTMLElement;
  delay?: number;
  duration?: number;
  trigger?: HTMLElement;
}

export function animateWorkItem(
  opts: WorkItemAnimationOptions,
): () => void {
  registerPlugins();
  const { item, delay = 0, duration = 0.9, trigger } = opts;

  gsap.set(item, {
    opacity: 0,
    rotationY: 45,
    y: 60,
    transformPerspective: 1000,
    transformOrigin: "center center",
    force3D: true,
  });

  const tween = gsap.to(item, {
    opacity: 1,
    rotationY: 0,
    y: 0,
    duration,
    delay,
    ease: "expo.out",
    scrollTrigger: {
      trigger: trigger ?? item,
      start: "top 85%",
      toggleActions: "play none none reverse",
    },
  });

  return () => {
    tween.scrollTrigger?.kill();
    tween.kill();
    gsap.set(item, { clearProps: "all" });
  };
}

/* =========================================================================
 * createReturnHomeAnimation
 * =======================================================================*/

export interface ReturnHomeOptions {
  track: HTMLElement;
  wrapper: HTMLElement;
  duration?: number;
}

export function createReturnHomeAnimation(opts: ReturnHomeOptions): gsap.core.Timeline {
  registerPlugins();
  const { track, wrapper, duration = 1.2 } = opts;

  const tl = gsap.timeline();

  tl.to(track, { x: 0, duration, ease: "expo.inOut" });
  tl.add(() => {
    const targetY = wrapper.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: targetY, behavior: "auto" });
  }, ">");

  return tl;
}
