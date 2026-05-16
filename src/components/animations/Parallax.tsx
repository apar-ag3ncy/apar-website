/**
 * components/animations/Parallax.tsx
 *
 * Scroll-bound parallax layer.
 *
 *   - Negative `speed` translates SLOWER than the page (background layers).
 *   - Positive `speed` translates FASTER than the page (foreground layers).
 *   - Values in roughly the range [-1, 1] feel natural. Beyond ±1 looks jumpy.
 *
 * Implementation:
 *   - Uses Framer Motion's `useScroll` against the element itself with
 *     `offset: ["start end", "end start"]` so progress is 0 when the element
 *     enters the bottom of the viewport and 1 when it leaves the top.
 *   - `useTransform` maps progress to a Y offset. A spring smooths it.
 *
 * Respects `prefers-reduced-motion`: renders children unwrapped.
 */

"use client";

import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { useRef } from "react";
import type { CSSProperties, ReactNode } from "react";

import { usePrefersReducedMotion } from "@/hooks/useWindowSize";

export interface ParallaxProps {
  children: ReactNode;
  /**
   * Speed coefficient. Negative = moves slower than scroll (background).
   * Positive = moves faster (foreground). Default `-0.3`.
   */
  speed?: number;
  /**
   * Maximum pixel offset in either direction. Default `120`. Prevents extreme
   * displacement on very long scroll containers.
   */
  maxOffsetPx?: number;
  /**
   * Spring tightness. Higher = snappier, lower = floatier. Default `120`.
   */
  stiffness?: number;
  /**
   * Spring damping. Higher = less oscillation. Default `30`.
   */
  damping?: number;
  /** Class applied to the outer wrapper. */
  className?: string;
  /** Inline style on the outer wrapper. */
  style?: CSSProperties;
  /** Render the wrapper as. Default `"div"`. */
  as?: "div" | "section" | "figure" | "span";
}

/**
 * @example A background image that moves at half the page speed
 *   <Parallax speed={-0.5}>
 *     <Image src="/hero.jpg" alt="" fill />
 *   </Parallax>
 *
 * @example A foreground caption that races ahead of the scroll
 *   <Parallax speed={0.4} maxOffsetPx={60}>
 *     <p>Featured project</p>
 *   </Parallax>
 */
export function Parallax({
  children,
  speed = -0.3,
  maxOffsetPx = 120,
  stiffness = 120,
  damping = 30,
  className,
  style,
  as = "div",
}: ParallaxProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  // `useScroll` returns a MotionValue<number> in [0, 1] representing how far
  // through its scroll range the element is. The offset config means:
  //   0 → element's top is at the viewport bottom
  //   1 → element's bottom is at the viewport top
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  // Map progress to a pixel offset. We invert speed sign so positive speed
  // values intuitively mean "moves down faster than scroll".
  const yRaw = useTransform(
    scrollYProgress,
    [0, 1],
    [maxOffsetPx * -speed, maxOffsetPx * speed],
  );
  const y = useSpring(yRaw, { stiffness, damping, mass: 0.5 });

  if (reducedMotion) {
    return wrapEl(as, { ref, className, style, children });
  }

  const motionStyle: CSSProperties = {
    ...style,
    // Stable transform layer for the GPU.
    willChange: "transform",
  };

  switch (as) {
    case "section":
      return (
        <motion.section ref={ref} className={className} style={{ ...motionStyle, y }}>
          {children}
        </motion.section>
      );
    case "figure":
      return (
        <motion.figure ref={ref} className={className} style={{ ...motionStyle, y }}>
          {children}
        </motion.figure>
      );
    case "span":
      return (
        <motion.span ref={ref} className={className} style={{ ...motionStyle, y, display: "inline-block" }}>
          {children}
        </motion.span>
      );
    case "div":
    default:
      return (
        <motion.div ref={ref} className={className} style={{ ...motionStyle, y }}>
          {children}
        </motion.div>
      );
  }
}

/* =========================================================================
 * Helpers
 * =======================================================================*/

type WrapProps = {
  ref: React.RefObject<HTMLDivElement | null>;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
};

function wrapEl(as: NonNullable<ParallaxProps["as"]>, props: WrapProps) {
  switch (as) {
    case "section":
      return <section {...props} ref={props.ref as never} />;
    case "figure":
      return <figure {...props} ref={props.ref as never} />;
    case "span":
      return <span {...props} ref={props.ref as never} />;
    case "div":
    default:
      return <div {...props} ref={props.ref} />;
  }
}
