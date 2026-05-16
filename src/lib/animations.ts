/**
 * lib/animations.ts
 *
 * Central animation library for the Apar website.
 *
 * Stack assumptions:
 *   - framer-motion ^12 (React 19 compatible)
 *   - lenis ^1.3 (smooth scroll)
 *   - three ^0.184 (raw, no R3F)
 *   - Tailwind v4 (CSS custom properties available via :root)
 *
 * What this file exports:
 *   1. EASINGS        — cubic-bezier tuples for Framer Motion + CSS strings
 *   2. DURATIONS      — duration tokens in seconds (FM) and ms (CSS)
 *   3. STAGGERS       — sibling delay tokens in seconds
 *   4. VARIANTS       — pre-built Framer Motion Variants for common patterns
 *   5. TRANSITIONS    — quick-pick Transition objects
 *   6. Helpers        — buildReveal, withReducedMotion, etc.
 *   7. Three.js setup — createScene(), createRenderer(), animation-loop helpers
 *
 * Conventions:
 *   - Framer Motion durations are SECONDS. CSS / Lenis durations are MS.
 *   - Easings are exported as TUPLES (FM-compatible) and STRINGS (CSS).
 *   - Anything that touches `window` is guarded with `typeof window !== "undefined"`.
 */

import type { Transition, Variants } from "framer-motion";
import * as THREE from "three";

/* =========================================================================
 * 1. Easings
 * =======================================================================*/

/**
 * Named easings. Tuples are Framer Motion compatible; strings are CSS.
 *
 * Token meanings:
 *   - out:    expo.out — default for entrances
 *   - inOut:  expo.inOut — page transitions, clip reveals
 *   - smooth: power2.out — hover / micro transitions
 *   - snap:   power4.inOut — line draws
 *   - back:   slight overshoot for playful elements
 *   - linear: scroll-bound timelines
 */
export const EASINGS = {
  out: {
    cubic: [0.16, 1, 0.3, 1] as const,
    css: "cubic-bezier(0.16, 1, 0.3, 1)",
  },
  inOut: {
    cubic: [0.87, 0, 0.13, 1] as const,
    css: "cubic-bezier(0.87, 0, 0.13, 1)",
  },
  smooth: {
    cubic: [0.25, 0.1, 0.25, 1] as const,
    css: "cubic-bezier(0.25, 0.1, 0.25, 1)",
  },
  snap: {
    cubic: [0.76, 0, 0.24, 1] as const,
    css: "cubic-bezier(0.76, 0, 0.24, 1)",
  },
  back: {
    cubic: [0.34, 1.56, 0.64, 1] as const,
    css: "cubic-bezier(0.34, 1.56, 0.64, 1)",
  },
  linear: {
    cubic: [0, 0, 1, 1] as const,
    css: "linear",
  },
} as const;

export type EasingName = keyof typeof EASINGS;

/** Get a Framer Motion-compatible easing tuple. */
export function easingTuple(name: EasingName): readonly [number, number, number, number] {
  return EASINGS[name].cubic;
}

/** Get a CSS cubic-bezier() string. */
export function easingCss(name: EasingName): string {
  return EASINGS[name].css;
}

/* =========================================================================
 * 2. Durations
 * =======================================================================*/

/**
 * Duration tokens in MILLISECONDS. Use {@link toSeconds} for Framer Motion.
 *
 * Usage rule of thumb:
 *   - xs/sm:  hover transitions, micro animations
 *   - md/lg:  reveals, card hovers
 *   - xl+:    hero entrances, signature moments
 *   - scrub:  not a duration — tied to scroll position
 */
export const DURATIONS_MS = {
  xs: 180,
  sm: 260,
  md: 400,
  lg: 700,
  xl: 900,
  "2xl": 1100,
  "3xl": 1400,
  hero: 1200,
} as const;

export type DurationName = keyof typeof DURATIONS_MS;

/** Convert any of our duration tokens to seconds (for Framer Motion). */
export function toSeconds(name: DurationName | number): number {
  if (typeof name === "number") return name / 1000;
  return DURATIONS_MS[name] / 1000;
}

/* =========================================================================
 * 3. Staggers
 * =======================================================================*/

/** Stagger tokens in SECONDS (Framer Motion uses seconds for staggerChildren). */
export const STAGGERS = {
  tight: 0.04,
  default: 0.06,
  loose: 0.08,
  section: 0.12,
} as const;

export type StaggerName = keyof typeof STAGGERS;

/* =========================================================================
 * 4. Framer Motion Variants — ready-to-use
 * =======================================================================*/

/**
 * Generic fade + translateY entrance.
 *
 * @example
 * <motion.div variants={fadeIn()} initial="hidden" whileInView="show" viewport={{ once: true }} />
 */
export function fadeIn(opts?: {
  fromY?: number;
  durationMs?: number;
  easing?: EasingName;
  delay?: number;
}): Variants {
  const { fromY = 24, durationMs = DURATIONS_MS.lg, easing = "out", delay = 0 } = opts ?? {};
  return {
    hidden: { opacity: 0, y: fromY },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        duration: durationMs / 1000,
        ease: easingTuple(easing),
        delay,
      },
    },
  };
}

/**
 * Masked line reveal — y:110% → 0 with overflow:hidden parent.
 * The PARENT must clip the child; this variant only animates the child.
 *
 * @example
 * <span style={{ display: "block", overflow: "hidden" }}>
 *   <motion.span variants={maskReveal()} initial="hidden" animate="show" />
 * </span>
 */
export function maskReveal(opts?: {
  durationMs?: number;
  easing?: EasingName;
  delay?: number;
}): Variants {
  const { durationMs = DURATIONS_MS.xl, easing = "out", delay = 0 } = opts ?? {};
  return {
    hidden: { y: "110%", skewY: 4 },
    show: {
      y: "0%",
      skewY: 0,
      transition: {
        duration: durationMs / 1000,
        ease: easingTuple(easing),
        delay,
      },
    },
  };
}

/**
 * Clip-path top-to-bottom reveal. Combine with a scale-down on the inner img
 * for the "settle" effect.
 */
export function clipReveal(opts?: {
  direction?: "top" | "bottom" | "left" | "right";
  durationMs?: number;
  easing?: EasingName;
}): Variants {
  const { direction = "top", durationMs = DURATIONS_MS["2xl"], easing = "inOut" } = opts ?? {};
  const insetMap: Record<NonNullable<typeof direction>, string> = {
    top: "inset(0 0 100% 0)",
    bottom: "inset(100% 0 0 0)",
    left: "inset(0 100% 0 0)",
    right: "inset(0 0 0 100%)",
  };
  return {
    hidden: { clipPath: insetMap[direction] },
    show: {
      clipPath: "inset(0 0 0 0)",
      transition: {
        duration: durationMs / 1000,
        ease: easingTuple(easing),
      },
    },
  };
}

/**
 * Container variant that staggers its direct `item` children.
 *
 * @example
 * <motion.div variants={staggerContainer()} initial="hidden" animate="show">
 *   {items.map(x => <motion.div key={x.id} variants={fadeIn()} />)}
 * </motion.div>
 */
export function staggerContainer(opts?: {
  stagger?: StaggerName | number;
  delayChildren?: number;
}): Variants {
  const { stagger = "default", delayChildren = 0 } = opts ?? {};
  const staggerChildren = typeof stagger === "number" ? stagger : STAGGERS[stagger];
  return {
    hidden: {},
    show: {
      transition: { staggerChildren, delayChildren },
    },
  };
}

/** Card hover — scale + tag slide are driven by the parent `whileHover` state. */
export const cardHover = {
  image: {
    rest: { scale: 1 },
    hover: {
      scale: 1.06,
      transition: { duration: toSeconds("lg"), ease: easingTuple("out") },
    },
  },
  tag: {
    rest: { y: 8, opacity: 0.6 },
    hover: {
      y: 0,
      opacity: 1,
      transition: { duration: toSeconds("md"), ease: easingTuple("out") },
    },
  },
} as const;

/** Page-transition overlay wipe. Use with AnimatePresence mode="wait". */
export const pageTransition = {
  overlay: {
    initial: { y: "100%" },
    animate: { y: "-100%" },
    exit: { y: "100%" },
    transition: { duration: toSeconds("xl"), ease: easingTuple("inOut") },
  },
} as const;

/* =========================================================================
 * 5. Transitions — quick-pick reusable Transition objects
 * =======================================================================*/

export const TRANSITIONS = {
  hoverFast: { duration: toSeconds("sm"), ease: easingTuple("smooth") } satisfies Transition,
  hoverSlow: { duration: toSeconds("lg"), ease: easingTuple("out") } satisfies Transition,
  entrance: { duration: toSeconds("xl"), ease: easingTuple("out") } satisfies Transition,
  pageTransition: { duration: toSeconds("xl"), ease: easingTuple("inOut") } satisfies Transition,
  spring: { type: "spring" as const, stiffness: 260, damping: 28 } satisfies Transition,
  springSoft: { type: "spring" as const, stiffness: 120, damping: 20 } satisfies Transition,
} as const;

/* =========================================================================
 * 6. Helpers
 * =======================================================================*/

/**
 * SSR-safe check for `prefers-reduced-motion: reduce`.
 * Returns `false` on the server (assume full motion until hydration).
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Returns a transition with duration collapsed to ~instant when the user
 * prefers reduced motion. Use as a wrapper anywhere you build a Transition.
 *
 * @example
 * <motion.div transition={withReducedMotion({ duration: 0.9, ease: easingTuple("out") })} />
 */
export function withReducedMotion(transition: Transition): Transition {
  if (!prefersReducedMotion()) return transition;
  return { ...transition, duration: 0.001 };
}

/**
 * Linear interpolation. Used by manual rAF loops (cursor, scroll-velocity).
 */
export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

/**
 * Map a value from [inMin, inMax] to [outMin, outMax], optionally clamped.
 */
export function mapRange(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number,
  clamp = true,
): number {
  const t = (value - inMin) / (inMax - inMin);
  const v = outMin + (outMax - outMin) * t;
  if (!clamp) return v;
  const lo = Math.min(outMin, outMax);
  const hi = Math.max(outMin, outMax);
  return Math.max(lo, Math.min(hi, v));
}

/**
 * Clamp a numeric value to a range.
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/* =========================================================================
 * 7. Three.js setup helpers
 *
 * Raw three.js — we are NOT using react-three-fiber. These helpers wrap the
 * boilerplate so component files stay focused on the scene.
 * =======================================================================*/

/** Configuration for {@link createRenderer}. */
export interface RendererConfig {
  /** Mount canvas to this element. */
  container: HTMLElement;
  /** Background color (CSS hex). `null` for transparent. */
  background?: `#${string}` | null;
  /** Cap device pixel ratio. Default `Math.min(devicePixelRatio, 1.5)`. */
  dprCap?: number;
  /** Enable antialias. Default true on desktop, false on mobile. */
  antialias?: boolean;
}

/**
 * Create a WebGLRenderer with sensible defaults (DPR cap, alpha, premultiplied).
 *
 * The renderer is appended to `container`. Caller is responsible for calling
 * `renderer.dispose()` on teardown.
 */
export function createRenderer(config: RendererConfig): THREE.WebGLRenderer {
  const isMobile = typeof window !== "undefined" && window.matchMedia("(max-width: 768px)").matches;
  const {
    container,
    background = null,
    dprCap = isMobile ? 1.5 : 2,
    antialias = !isMobile,
  } = config;

  const renderer = new THREE.WebGLRenderer({
    antialias,
    alpha: background === null,
    powerPreference: "high-performance",
  });

  const dpr = Math.min(typeof window === "undefined" ? 1 : window.devicePixelRatio, dprCap);
  renderer.setPixelRatio(dpr);
  renderer.setSize(container.clientWidth, container.clientHeight, false);

  if (background !== null) {
    renderer.setClearColor(new THREE.Color(background), 1);
  } else {
    renderer.setClearColor(0x000000, 0);
  }

  // Color management (three r150+). We assume sRGB output.
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  container.appendChild(renderer.domElement);
  Object.assign(renderer.domElement.style, {
    width: "100%",
    height: "100%",
    display: "block",
  });

  return renderer;
}

/**
 * Build a scene + perspective camera sized for a container.
 *
 * @returns disposer that cleans up GL state. Call from your cleanup effect.
 */
export function createScene(opts?: {
  fov?: number;
  near?: number;
  far?: number;
  cameraZ?: number;
}): { scene: THREE.Scene; camera: THREE.PerspectiveCamera } {
  const { fov = 50, near = 0.1, far = 100, cameraZ = 6 } = opts ?? {};
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1, near, far);
  camera.position.set(0, 0, cameraZ);
  return { scene, camera };
}

/**
 * Resize the renderer + camera to match the container's bounding box.
 * Returns true if a resize actually happened (use to gate render-on-demand).
 */
export function resizeRenderer(
  renderer: THREE.WebGLRenderer,
  camera: THREE.PerspectiveCamera,
  container: HTMLElement,
): boolean {
  const width = container.clientWidth;
  const height = container.clientHeight;
  const canvas = renderer.domElement;
  const needsResize = canvas.width !== width || canvas.height !== height;
  if (!needsResize) return false;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  return true;
}

/**
 * rAF loop wrapper that respects reduced-motion and visibility changes.
 *
 * @returns a stop function that cancels the loop.
 *
 * @example
 * const stop = startAnimationLoop((time) => {
 *   mesh.rotation.y = time * 0.0005;
 *   renderer.render(scene, camera);
 * });
 * // later: stop();
 */
export function startAnimationLoop(
  tick: (time: number, deltaMs: number) => void,
  opts?: { respectReducedMotion?: boolean },
): () => void {
  const { respectReducedMotion = true } = opts ?? {};
  if (typeof window === "undefined") return () => {};
  if (respectReducedMotion && prefersReducedMotion()) {
    // One initial tick so the static frame paints.
    tick(0, 0);
    return () => {};
  }

  let rafId = 0;
  let last = performance.now();
  let stopped = false;

  const loop = (now: number) => {
    if (stopped) return;
    const delta = now - last;
    last = now;
    tick(now, delta);
    rafId = requestAnimationFrame(loop);
  };

  // Pause loop when tab is hidden — saves battery on mobile.
  const onVisibilityChange = () => {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
    } else {
      last = performance.now();
      rafId = requestAnimationFrame(loop);
    }
  };
  document.addEventListener("visibilitychange", onVisibilityChange);

  rafId = requestAnimationFrame(loop);

  return () => {
    stopped = true;
    cancelAnimationFrame(rafId);
    document.removeEventListener("visibilitychange", onVisibilityChange);
  };
}

/**
 * Full GL teardown for a renderer + scene. Call from `useEffect` cleanup.
 *
 * Walks the scene graph disposing geometries and materials.
 */
export function disposeScene(scene: THREE.Scene, renderer: THREE.WebGLRenderer): void {
  scene.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    if (Array.isArray(mesh.material)) {
      for (const m of mesh.material) disposeMaterial(m);
    } else if (mesh.material) {
      disposeMaterial(mesh.material);
    }
  });
  renderer.dispose();
  renderer.domElement.remove();
}

function disposeMaterial(material: THREE.Material): void {
  // Dispose any textures attached as uniforms / standard properties.
  for (const value of Object.values(material) as unknown[]) {
    if (value instanceof THREE.Texture) value.dispose();
  }
  material.dispose();
}
