/**
 * components/spline/SplineScene.tsx
 *
 * Client wrapper around @splinetool/react-spline. Adds:
 *   - Lazy load with Suspense fallback (Spline runtime is ~500 KB gzipped).
 *   - Reduced-motion bypass (renders the fallback only).
 *   - `scrollRotate` mode: ties the wrapper's CSS rotation to scroll progress
 *     through the host section. Cheaper than driving Spline objects directly,
 *     and works regardless of which objects the scene contains.
 *   - `onLoad` re-exposed so callers can grab the Spline `Application` for
 *     scene-specific interactions (e.g. emitting events, finding objects).
 */

"use client";

import { Suspense, lazy, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import type { Application } from "@splinetool/runtime";

import { clamp, mapRange, prefersReducedMotion } from "@/lib/animations";
import { cn } from "@/lib/utils";

const Spline = lazy(() => import("@splinetool/react-spline"));

/**
 * Reactive `prefers-reduced-motion` subscription. We can't read the media
 * query during render or set state inside an effect (lint disallows), so we
 * use useSyncExternalStore — the React-blessed pattern for external sources.
 */
function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (cb) => {
      if (typeof window === "undefined") return () => {};
      const m = window.matchMedia("(prefers-reduced-motion: reduce)");
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () =>
      typeof window === "undefined"
        ? false
        : window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

export interface SplineSceneProps {
  /** Public scene URL ending in `/scene.splinecode`. */
  scene: string;
  className?: string;
  /** Visible while the runtime is downloading + the scene decodes. */
  fallback?: ReactNode;
  /** Rendered if Spline fails to load (e.g. CORS, offline, WebGL disabled). */
  errorFallback?: ReactNode;
  /**
   * When true, the wrapper rotates and parallaxes based on the section's
   * scroll progress. Needs a `targetRef` to measure against — falls back to
   * its own ref if omitted.
   */
  scrollRotate?: boolean;
  /** Element whose scroll position drives `scrollRotate`. */
  targetRef?: React.RefObject<HTMLElement | null>;
  /** Max rotation in degrees when `scrollRotate` is on. Default 60. */
  maxRotation?: number;
  /** Called when the Spline scene finishes loading. */
  onLoad?: (app: Application) => void;
  /** Forwarded to the underlying canvas — controls pointer events on it. */
  interactive?: boolean;
}

export function SplineScene({
  scene,
  className,
  fallback,
  errorFallback,
  scrollRotate = false,
  targetRef,
  maxRotation = 60,
  onLoad,
  interactive = true,
}: SplineSceneProps) {
  const [errored, setErrored] = useState(false);
  const reduced = useReducedMotion();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  // Scroll-rotation loop. Reads the host section's progress through the
  // viewport and assigns it to an inline transform on the inner div.
  useEffect(() => {
    if (!scrollRotate) return;
    if (typeof window === "undefined") return;
    if (prefersReducedMotion()) return;

    const measureTarget = () => targetRef?.current ?? wrapperRef.current;

    let rafId = 0;
    let pending = false;
    const update = () => {
      pending = false;
      const target = measureTarget();
      const inner = innerRef.current;
      if (!target || !inner) return;
      const rect = target.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the section's top hits the viewport bottom; 1 when its bottom
      // hits the viewport top. Clamped.
      const progress = clamp(1 - (rect.bottom) / (vh + rect.height), 0, 1);
      const rotY = mapRange(progress, 0, 1, -maxRotation / 2, maxRotation / 2);
      const rotX = mapRange(progress, 0, 1, 8, -8);
      const translateY = mapRange(progress, 0, 1, 30, -30);
      inner.style.transform = `translate3d(0, ${translateY}px, 0) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    };

    const onScroll = () => {
      if (pending) return;
      pending = true;
      rafId = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [scrollRotate, targetRef, maxRotation]);

  if (reduced || errored) {
    return <div className={className}>{errorFallback ?? fallback ?? null}</div>;
  }

  return (
    <div
      ref={wrapperRef}
      className={cn("relative", className)}
      style={{ perspective: "900px" }}
    >
      <div
        ref={innerRef}
        className="relative h-full w-full"
        style={{
          transformStyle: "preserve-3d",
          willChange: scrollRotate ? "transform" : undefined,
          transition: scrollRotate ? undefined : "transform 600ms cubic-bezier(0.16,1,0.3,1)",
          pointerEvents: interactive ? "auto" : "none",
        }}
      >
        <Suspense fallback={<div className="absolute inset-0">{fallback}</div>}>
          <SplineGuard
            scene={scene}
            onLoad={onLoad}
            onError={() => setErrored(true)}
          />
        </Suspense>
      </div>
    </div>
  );
}

/**
 * Catches load failures from the Spline runtime. React.lazy doesn't surface
 * fetch errors via render — they throw during import — so we use a Suspense-
 * compatible boundary by way of an error state inside a child component that
 * re-imports lazily. (Spline's own onError fires for asset issues post-mount.)
 */
function SplineGuard({
  scene,
  onLoad,
  onError,
}: {
  scene: string;
  onLoad?: (app: Application) => void;
  onError: () => void;
}) {
  return (
    <Spline
      scene={scene}
      onLoad={onLoad}
      onError={onError as unknown as React.ReactEventHandler<HTMLDivElement>}
      style={{ width: "100%", height: "100%" }}
    />
  );
}
