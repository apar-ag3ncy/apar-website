/**
 * components/animations/FlowingLines.tsx
 *
 * Signature WebGL visual — translucent flowing tubes drifting through 3D space.
 * The visual reference is lusion.co's curly noise tubes with light scattering.
 *
 * Architecture:
 *   - This component is a CLIENT component (uses Three.js + window).
 *   - It mounts its renderer to an internal <div> ref, not the page <canvas>.
 *   - It tears down GL state on unmount (geometry, material, renderer).
 *   - It honors `prefers-reduced-motion` by rendering one static frame.
 *   - It scales quality by viewport via `getResponsiveQuality()`.
 *
 * Importing pattern (Next.js 16):
 *   In a Server Component, wrap this in `next/dynamic({ ssr: false })`
 *   inside a Client Component proxy — `ssr: false` is NOT allowed in Server
 *   Components. See ANIMATION_IMPLEMENTATION.md for the proxy pattern.
 *
 * @example
 *   // src/components/sections/Hero.tsx (a Client Component):
 *   "use client";
 *   import dynamic from "next/dynamic";
 *   const FlowingLines = dynamic(
 *     () => import("@/components/animations/FlowingLines").then(m => m.FlowingLines),
 *     { ssr: false }
 *   );
 *   <FlowingLines color="#FF6B35" />
 */

"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

import {
  createRenderer,
  createScene,
  resizeRenderer,
  startAnimationLoop,
  disposeScene,
} from "@/lib/animations";
import {
  ORANGE_HEX,
  createLineSet,
  getResponsiveQuality,
  supportsWebGL2,
  rafThrottle,
  type LineSet,
} from "@/lib/three-helpers";

export interface FlowingLinesProps {
  /** Tube glow color. Defaults to brand orange. */
  color?: `#${string}`;
  /** Animation speed multiplier. Default 1. */
  speed?: number;
  /** Force-disable rendering (e.g. when offscreen container). Default false. */
  paused?: boolean;
  /** Canvas background color, or null for transparent (default). */
  background?: `#${string}` | null;
  /** Additional className applied to the container. */
  className?: string;
  /** Aria label for the container. Default "Decorative animation". */
  ariaLabel?: string;
}

/**
 * Mounts a Three.js scene of flowing tubes inside a 100%/100% container.
 *
 * Place inside a `position: relative` parent and size it via CSS:
 *   <div style={{ position: "relative", height: "100vh" }}>
 *     <FlowingLines />
 *   </div>
 */
export function FlowingLines({
  color = ORANGE_HEX,
  speed = 1,
  paused = false,
  background = null,
  className,
  ariaLabel = "Decorative animation",
}: FlowingLinesProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Fall back to nothing if WebGL2 unavailable. A static SVG/CSS visual
    // should be rendered by the parent in that case.
    if (!supportsWebGL2()) return;

    const quality = getResponsiveQuality();

    const renderer = createRenderer({
      container,
      background,
      dprCap: quality.dprCap,
      antialias: quality.antialias,
    });
    const { scene, camera } = createScene({ cameraZ: 6 });

    const lineSet: LineSet = createLineSet({
      color,
      speed,
      quality,
    });
    scene.add(lineSet.group);

    // Resize observer (debounced to one update per frame).
    const onResize = rafThrottle(() => {
      resizeRenderer(renderer, camera, container);
    });
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    // Initial render so the static frame paints even when paused.
    resizeRenderer(renderer, camera, container);
    lineSet.update(0);
    renderer.render(scene, camera);

    let stop = () => {};
    if (!paused) {
      stop = startAnimationLoop((time) => {
        lineSet.update(time);
        renderer.render(scene, camera);
      });
    }

    return () => {
      stop();
      resizeObserver.disconnect();
      lineSet.dispose();
      disposeScene(scene as THREE.Scene, renderer);
    };
    // `paused`/`color`/`speed`/`background` rebuilds the scene. That's
    // acceptable because the only consumer (the Hero) sets them once.
  }, [color, speed, paused, background]);

  return (
    <div
      ref={containerRef}
      className={className}
      role="img"
      aria-label={ariaLabel}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    />
  );
}
