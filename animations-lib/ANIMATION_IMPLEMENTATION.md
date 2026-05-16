# ANIMATION_IMPLEMENTATION.md

> Production-ready animation library for the Apar Next.js 16 website. This document explains how to drop the library into the existing project, how to use each piece, and the performance/compatibility considerations behind every API.

---

## 1. What's in the bundle

```
animations-lib/
├── ANIMATION_IMPLEMENTATION.md    ← this file
├── lib/
│   ├── animations.ts              easings, durations, FM variants, three.js setup
│   └── three-helpers.ts           flowing-line generator, GPU/responsive helpers
├── hooks/
│   ├── useScrollAnimation.ts      IntersectionObserver-based trigger
│   └── useWindowSize.ts           window size + breakpoint + reduced-motion
└── components/
    └── animations/
        ├── FlowingLines.tsx       signature WebGL visual (three.js)
        ├── ScrollReveal.tsx       generic scroll-triggered reveal
        ├── TextAnimation.tsx      line/word/char text reveals
        └── Parallax.tsx           scroll-bound parallax layer
```

---

## 2. Integration — copy the bundle into `src/`

Files mirror their final destinations under `src/`. Drop them in:

```bash
# From the project root (apar-website/):
cp -R animations-lib/lib/*               src/lib/
cp -R animations-lib/hooks/*             src/hooks/
cp -R animations-lib/components/animations/*  src/components/animations/
```

All files use the `@/...` path alias (configured in `tsconfig.json` as `@/* → ./src/*`). No edits required after the copy.

**No new dependencies needed.** The library uses only the packages already in `package.json`:

```
"framer-motion": "^12.38.0",
"lenis":         "^1.3.23",
"three":         "^0.184.0"
```

> Note for the design system docs: GSAP and ScrollTrigger are **not** part of this implementation. Every scroll trigger goes through `IntersectionObserver` or Framer Motion's `useScroll`. If GSAP is later added, the `useScrollAnimation` hook can be swapped to use ScrollTrigger internally without changing any consumer.

---

## 3. The API surface, by file

### 3.1 `lib/animations.ts`

**Tokens.**

```ts
import { EASINGS, DURATIONS_MS, STAGGERS, easingTuple, easingCss, toSeconds } from "@/lib/animations";

easingTuple("out");           // [0.16, 1, 0.3, 1]  — Framer Motion
easingCss("out");             // "cubic-bezier(0.16, 1, 0.3, 1)" — CSS
DURATIONS_MS.xl;              // 900
toSeconds("xl");              // 0.9 — Framer Motion-ready
STAGGERS.default;             // 0.06
```

**Variants.** Pre-built Framer Motion `Variants` you can wire into any `motion.*` element:

```ts
import { fadeIn, maskReveal, clipReveal, staggerContainer, cardHover, pageTransition }
  from "@/lib/animations";
```

Each builder accepts `{ durationMs?, easing?, delay?, ... }` so you can override per consumer.

**Reusable transitions.**

```ts
import { TRANSITIONS } from "@/lib/animations";
TRANSITIONS.hoverFast      // { duration: 0.26, ease: easingTuple("smooth") }
TRANSITIONS.entrance       // 0.9s expo.out
TRANSITIONS.pageTransition // 0.9s expo.inOut
TRANSITIONS.spring         // { type: "spring", stiffness: 260, damping: 28 }
```

**Reduced-motion helper.**

```ts
import { withReducedMotion } from "@/lib/animations";
<motion.div transition={withReducedMotion({ duration: 0.9, ease: easingTuple("out") })} />
```

`withReducedMotion` collapses `duration` to ~instant when the user prefers reduced motion. Lossy but cheap — the higher-level components (`ScrollReveal`, `TextAnimation`, `Parallax`) already do this for you.

**Three.js setup.** Boilerplate for raw three.js renderers, scenes, the render loop, and disposal.

```ts
import {
  createRenderer, createScene, resizeRenderer, startAnimationLoop, disposeScene,
} from "@/lib/animations";
```

A canonical pattern is shown in §4.1.

---

### 3.2 `lib/three-helpers.ts`

The visual heart of the site:

```ts
import {
  ORANGE_HEX,
  buildFlowingLine,
  createCurlTubeMaterial,
  createLineSet,
  getResponsiveQuality,
  supportsWebGL2,
  rafThrottle,
  recommendedDpr,
  isLowEndDevice,
} from "@/lib/three-helpers";
```

- **`buildFlowingLine(opts?)`** → `TubeGeometry`. Catmull-Rom curve perturbed by trig noise, swept into a tube.
- **`createCurlTubeMaterial(opts?)`** → `ShaderMaterial`. Fresnel + light-scattering effect.
- **`createLineSet(opts?)`** → `{ group, update(time), dispose() }`. Convenience builder for the full visual; just `add(group)` to your scene and call `update(time)` each frame.
- **`getResponsiveQuality()`** → `{ tubeCount, radialSegments, tubularSegments, dprCap, antialias }`. Picks a profile from viewport + connection.
- **`rafThrottle(fn)`** — coalesces high-frequency events (resize) into one call per frame.

---

### 3.3 `hooks/useScrollAnimation.ts`

A single hook covering 80% of scroll-trigger needs.

```ts
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const { ref, isInView, hasBeenInView, ratio } = useScrollAnimation<HTMLElement>({
  threshold: 0,                            // or [0, 0.25, 0.5, 0.75, 1] for scrub
  rootMargin: "0px 0px -15% 0px",
  once: true,
  bypassWhenReducedMotion: true,           // counts as in-view immediately
});
```

**State returned:**
- `isInView` — currently intersecting
- `hasBeenInView` — has been at any point in this session (the field most consumers actually want)
- `ratio` — latest `intersectionRatio` (0–1); useful for scrub-style animations
- `isPending` — true until first observer callback

**Disabled mode.** Pass `disabled: true` to treat the element as always in view. Useful in tests or for trigger="mount" semantics in higher-level components.

---

### 3.4 `hooks/useWindowSize.ts`

```ts
import { useWindowSize, useMediaQuery, useBreakpoint, usePrefersReducedMotion } from "@/hooks/useWindowSize";

const { width, height, isMobile, isTablet, isDesktop, isPortrait, isReady } = useWindowSize();
const isWide = useBreakpoint("lg");
const reducedMotion = usePrefersReducedMotion();
```

- Resizes are rAF-throttled.
- Listens to both `resize` and `orientationchange` (iOS Safari does not always fire `resize` on rotate).
- SSR-safe: returns `{ width: 0, height: 0, isReady: false }` on the server, then syncs on first client effect.

---

### 3.5 `components/animations/*`

Four ready-to-use components. Each one is a **Client Component** (`"use client"` at the top).

#### `<FlowingLines />` — signature WebGL visual

```tsx
import dynamic from "next/dynamic";

// IMPORTANT — dynamic({ ssr: false }) must live inside a Client Component
// in Next.js 16. Place this import inside src/components/sections/Hero.tsx
// (which is "use client").
const FlowingLines = dynamic(
  () => import("@/components/animations/FlowingLines").then((m) => m.FlowingLines),
  { ssr: false }
);

<div className="relative h-screen">
  <FlowingLines color="#FF6B35" speed={1} />
  <h1 className="relative z-10">Bold Ideas, Brought to Life</h1>
</div>
```

Props:

| Prop | Type | Default | Notes |
|---|---|---|---|
| `color` | `\`#${string}\`` | `"#FF6B35"` | Tube glow color |
| `speed` | `number` | `1` | Animation speed multiplier |
| `paused` | `boolean` | `false` | Pause the rAF loop (still renders one frame) |
| `background` | `\`#${string}\` \| null` | `null` | Canvas background; `null` = transparent |
| `className` | `string` | — | Applied to the wrapper |
| `ariaLabel` | `string` | `"Decorative animation"` | Screen-reader label |

What it does internally:
- Mounts a Three.js renderer to a `position: absolute; inset: 0; pointer-events: none` div.
- Picks quality from `getResponsiveQuality()`.
- Honors `prefers-reduced-motion` (renders one static frame).
- Disposes geometry + material + renderer on unmount.
- Falls back to no render when WebGL2 isn't supported — parent should provide a static visual in that case.

#### `<ScrollReveal />` — generic reveal

```tsx
import { ScrollReveal } from "@/components/animations/ScrollReveal";

<ScrollReveal variant="fade" delay={0.1}>
  <p>This fades in on scroll.</p>
</ScrollReveal>

<ScrollReveal variant="clip" clipDirection="top">
  <img src="…" />
</ScrollReveal>
```

Variants: `"fade"` (default), `"mask"`, `"clip"`, `"scale"`. All durations/easings are token-driven.

#### `<TextAnimation />` — line/word/char text reveals

```tsx
import { TextAnimation } from "@/components/animations/TextAnimation";

<TextAnimation
  as="h1"
  text={"Bold Ideas,\nBrought to Life"}
  granularity="line"
  stagger="default"
  duration="hero"
  accentWords={["Ideas"]}
/>
```

- For `granularity="line"`, force breaks with `\n` in the source string.
- `accentWords` are rendered in `var(--apar-accent, #FF6B35)`.
- Animation waits for `document.fonts.ready` to avoid FOUT-driven layout jumps.
- Under reduced motion, the raw text renders without any splitting or animation.

#### `<Parallax />` — scroll-bound layer

```tsx
import { Parallax } from "@/components/animations/Parallax";

<Parallax speed={-0.5}>           {/* background — slower than scroll */}
  <img src="/hero-bg.jpg" />
</Parallax>

<Parallax speed={0.4} maxOffsetPx={60}>  {/* foreground caption */}
  <span className="caption">Featured project</span>
</Parallax>
```

Speed convention: negative = slower than scroll (background), positive = faster (foreground). Stick to roughly `[-1, 1]` for natural motion.

---

## 4. Canonical patterns

### 4.1 Hero with `<FlowingLines>` + `<TextAnimation>`

```tsx
// src/components/sections/Hero.tsx
"use client";

import dynamic from "next/dynamic";
import { TextAnimation } from "@/components/animations/TextAnimation";

const FlowingLines = dynamic(
  () => import("@/components/animations/FlowingLines").then((m) => m.FlowingLines),
  { ssr: false }
);

export function Hero() {
  return (
    <section className="relative h-screen overflow-hidden">
      <FlowingLines color="#FF6B35" />
      <div className="absolute inset-0 flex items-end p-12">
        <TextAnimation
          as="h1"
          text={"Bold Ideas,\nBrought to Life."}
          granularity="line"
          duration="hero"
          accentWords={["Ideas"]}
          className="text-6xl md:text-8xl"
        />
      </div>
    </section>
  );
}
```

### 4.2 Project card grid with staggered scroll-in

```tsx
"use client";
import { motion } from "framer-motion";
import { fadeIn, staggerContainer } from "@/lib/animations";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

export function CardGrid({ projects }) {
  const { ref, hasBeenInView } = useScrollAnimation<HTMLDivElement>();
  return (
    <motion.div
      ref={ref}
      variants={staggerContainer({ stagger: "loose" })}
      initial="hidden"
      animate={hasBeenInView ? "show" : "hidden"}
      className="grid grid-cols-1 md:grid-cols-3 gap-8"
    >
      {projects.map((p) => (
        <motion.article key={p.slug} variants={fadeIn({ fromY: 60 })}>
          {/* card content */}
        </motion.article>
      ))}
    </motion.div>
  );
}
```

### 4.3 Image with clip-path reveal + parallax

```tsx
<Parallax speed={-0.2}>
  <ScrollReveal variant="clip" clipDirection="top">
    <img src="/projects/oryzo-cover.avif" alt="Oryzo AI" />
  </ScrollReveal>
</Parallax>
```

The `<Parallax>` is the outer layer; `<ScrollReveal>` clips on entry. Order matters — parallax wraps the clipped element so the clip animation isn't translated as a whole.

### 4.4 Smooth scroll integration (Lenis)

Lenis isn't part of this library — it lives in a `<SmoothScroll>` layout component. Wiring it up:

```tsx
// src/components/layout/SmoothScroll.tsx
"use client";
import Lenis from "lenis";
import { useEffect } from "react";

export function SmoothScroll() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
    return () => lenis.destroy();
  }, []);
  return null;
}
```

**Next.js 16 note.** In v16, Next.js **no longer overrides** `scroll-behavior` during navigation. If you have CSS `scroll-behavior: smooth` set and want Next.js to handle the per-route scroll reset, add `data-scroll-behavior="smooth"` to your `<html>` element in `src/app/layout.tsx`. With Lenis active, the scroll-behavior CSS rule is mostly moot.

---

## 5. Performance notes

### 5.1 60fps budget

Target: 60fps on the home page on a Pixel 6a / iPhone 12. Tactics:

- **Single rAF loop per scene.** `startAnimationLoop()` is one loop. Don't spawn a second one — share frame time.
- **GPU-only properties.** Animate `transform` and `opacity` only. The variants in `lib/animations.ts` follow this rule.
- **`will-change: transform`** is set on actively-animating elements in the components. We don't apply it permanently.
- **DPR cap.** `getResponsiveQuality()` caps at 1.5 on mobile, 2 on desktop. Never `setPixelRatio(devicePixelRatio)` raw.
- **Pause on tab hidden.** `startAnimationLoop()` listens to `visibilitychange` and cancels rAF when the tab is backgrounded.
- **WebGL is opt-in.** `<FlowingLines>` is dynamically imported. Other sections render zero Three.js code.

### 5.2 Initial JS budget

- **Lenis** is small (~5KB gzipped) and imported only inside `<SmoothScroll>`.
- **Three.js** ships only inside `<FlowingLines>` chunks because of the `next/dynamic({ ssr: false })` pattern.
- **Framer Motion** can be tree-shaken further via `LazyMotion` if needed; for now we use full `motion`.

If bundle size becomes a problem, swap any `motion.div` for the lazy variant:

```tsx
import { LazyMotion, domAnimation, m } from "framer-motion";
<LazyMotion features={domAnimation}>
  <m.div animate={{ x: 100 }} />
</LazyMotion>
```

### 5.3 Reduced-motion compliance

Every component in this bundle observes `prefers-reduced-motion: reduce`:

| Component | Behavior under reduced motion |
|---|---|
| `<FlowingLines>` | Renders one static frame; rAF loop is not started |
| `<ScrollReveal>` | `useScrollAnimation` treats element as already in view → no entrance animation |
| `<TextAnimation>` | Returns the raw text without splitting or animation |
| `<Parallax>` | Renders children with no scroll-bound transform |

Document this in QA: all four components must show **no motion** when the OS-level toggle is on.

### 5.4 Memory hygiene

- `<FlowingLines>` traverses its scene and calls `geometry.dispose()` + `material.dispose()` on unmount.
- `renderer.domElement` is removed from the DOM after disposal.
- `IntersectionObserver` and `ResizeObserver` are explicitly disconnected in every cleanup function.
- Long-running rAF loops cancel themselves on cleanup.

---

## 6. Browser compatibility

Targets per Next.js 16's minimums: Chrome 111+, Edge 111+, Firefox 111+, Safari 16.4+. Within those:

| Feature | Status |
|---|---|
| `IntersectionObserver` | All targets ✓ |
| `ResizeObserver` | All targets ✓ |
| `WebGL2` | All targets ✓ — verified via `supportsWebGL2()` before mounting |
| `Intl.Segmenter` | Chrome/Edge ✓, Safari 14.1+ ✓, Firefox 125+ — falls back to `Array.from` |
| `clip-path: inset(...)` animation | All targets ✓ |
| `animation-timeline: view()` (scroll-driven) | Chrome 115+, Edge 115+; **not** Safari/Firefox — we don't depend on it |
| `prefers-reduced-motion` | All targets ✓ |
| CSS custom properties + Tailwind v4 `@theme` | All targets ✓ |

**Graceful degradation.**
- No WebGL2 → `<FlowingLines>` renders nothing. Pair it with a static SVG fallback in the parent.
- No `Intl.Segmenter` → emoji + complex graphemes may split unexpectedly in `<TextAnimation granularity="char">`. Not a runtime error.
- No `IntersectionObserver` → `useScrollAnimation` reports always-in-view (fail open, content visible).

---

## 7. SSR / hydration notes

- All four components are `"use client"`. They can be imported from Server Components, but the boundary must be respected.
- `next/dynamic({ ssr: false })` for `<FlowingLines>` must be declared **inside a Client Component** in Next.js 16. Placing the `dynamic()` call in a Server Component results in a build error. The Hero example in §4.1 shows the correct pattern.
- `useWindowSize` returns `{ isReady: false, width: 0, height: 0 }` on the server. Branch on `isReady` when layout depends on it to avoid hydration mismatches.

---

## 8. Testing recipes

### 8.1 Reduced-motion (Playwright)

```ts
test("hero has no motion when user prefers reduced motion", async ({ page, context }) => {
  await context.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  // The hero canvas must not be animating — sample two frames 250ms apart.
  // Easiest assertion: the headline text is fully visible immediately.
  await expect(page.locator("h1")).toHaveCSS("opacity", "1");
});
```

### 8.2 In-view trigger (Vitest + jsdom)

`useScrollAnimation` falls back to "always in view" under jsdom (no IntersectionObserver). Consumers that depend on the in-view trigger should be tested with Playwright instead.

### 8.3 Memory leak smoke test (Playwright)

```ts
test("hero scene disposes after unmount", async ({ page }) => {
  await page.goto("/");
  const before = await page.evaluate(() => (performance as any).memory?.usedJSHeapSize);
  for (let i = 0; i < 10; i++) {
    await page.goto("/projects");
    await page.goto("/");
  }
  await page.waitForTimeout(1000);
  const after = await page.evaluate(() => (performance as any).memory?.usedJSHeapSize);
  // Allow up to 2× growth, but flag larger leaks.
  expect(after).toBeLessThan(before * 2);
});
```

---

## 9. Open follow-ups

1. **Lenis as a global ticker.** When the smooth-scroll layout component lands, route `IntersectionObserver` callbacks through it for perfect timing alignment. Today they run independently.
2. **Optional GSAP path.** If we later add GSAP for pinned horizontal scroll (§8 of `ANIMATION_PATTERNS.md`), `useScrollAnimation` can be swapped to a `ScrollTrigger` implementation behind the existing API.
3. **`<ViewTransition>` (React 19.2 + Next 16).** Native React `<ViewTransition>` is now stable for navigation animations. It complements (does not replace) Framer Motion. Worth piloting on shared-element transitions like a thumbnail → hero on `/projects/[slug]`.
4. **Custom cursor + magnetic CTA.** Not part of this animation library — those belong in `components/layout/` (cursor) and `components/ui/` (magnetic button). Track in `COMPONENT_INVENTORY.md`.
5. **Text-splitting on rendered lines.** The current `<TextAnimation granularity="line">` requires explicit `\n`. If we need wrap-aware line splitting, we'll need to measure layout — not blocked by anything but worth confirming the headline copy in `content/` always uses explicit breaks first.

---

## 10. Quick reference card

```ts
// Tokens
import { EASINGS, DURATIONS_MS, STAGGERS, easingTuple, easingCss, toSeconds } from "@/lib/animations";

// Variants (pre-built)
import { fadeIn, maskReveal, clipReveal, staggerContainer, cardHover, pageTransition, TRANSITIONS } from "@/lib/animations";

// Three.js setup
import { createRenderer, createScene, resizeRenderer, startAnimationLoop, disposeScene, lerp, mapRange, clamp } from "@/lib/animations";

// Flowing lines
import { ORANGE_HEX, buildFlowingLine, createLineSet, createCurlTubeMaterial, getResponsiveQuality, supportsWebGL2 } from "@/lib/three-helpers";

// Hooks
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { useWindowSize, useMediaQuery, useBreakpoint, usePrefersReducedMotion } from "@/hooks/useWindowSize";

// Components
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { TextAnimation } from "@/components/animations/TextAnimation";
import { Parallax } from "@/components/animations/Parallax";
// FlowingLines: import via next/dynamic({ ssr: false }) inside a Client Component
```
