/**
 * components/animations/ScrollReveal.tsx
 *
 * Generic scroll-triggered reveal. Wraps any children and animates them in
 * when they enter the viewport.
 *
 * Variants supported (via the `as` prop in mind, here through `variant`):
 *   - "fade"   — opacity + translateY
 *   - "mask"   — masked line reveal (children must be a single inline element)
 *   - "clip"   — clip-path reveal (top → bottom by default)
 *   - "scale"  — opacity + slight scale up from 0.96
 *
 * Usage rule of thumb:
 *   - Use this for one-off reveals of a single block (image, paragraph, card).
 *   - For per-character or per-word text reveals, use <TextAnimation />.
 *   - For continuous scroll-bound effects, use <Parallax /> or a raw
 *     useScrollAnimation() with `threshold: [0..1]`.
 */

"use client";

import { motion } from "framer-motion";
import type { Variants } from "framer-motion";
import type { CSSProperties, ReactNode } from "react";

import { clipReveal, fadeIn, maskReveal } from "@/lib/animations";
import type { EasingName } from "@/lib/animations";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

export type ScrollRevealVariant = "fade" | "mask" | "clip" | "scale";

export interface ScrollRevealProps {
  children: ReactNode;
  /** Pick a built-in variant. Default `"fade"`. */
  variant?: ScrollRevealVariant;
  /** Override duration in MS. */
  durationMs?: number;
  /** Named easing token. */
  easing?: EasingName;
  /** Delay in SECONDS. */
  delay?: number;
  /** Override starting translateY for the `fade` variant. */
  fromY?: number;
  /** Direction for the `clip` variant. */
  clipDirection?: "top" | "bottom" | "left" | "right";
  /** Trigger viewport offset. Default `"0px 0px -15% 0px"`. */
  rootMargin?: string;
  /** Play once and stop observing. Default `true`. */
  once?: boolean;
  /** Class applied to the outer wrapper. */
  className?: string;
  /** Inline style on the outer wrapper. */
  style?: CSSProperties;
  /** Render the wrapper as a specific element. Default `"div"`. */
  as?: "div" | "section" | "article" | "li" | "span";
}

const scaleVariants: Variants = {
  hidden: { opacity: 0, scale: 0.96 },
  show: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] },
  },
};

function pickVariants(props: ScrollRevealProps): Variants {
  const { variant = "fade", durationMs, easing, delay = 0, fromY, clipDirection } = props;
  switch (variant) {
    case "mask":
      return maskReveal({ durationMs, easing, delay });
    case "clip":
      return clipReveal({ durationMs, easing, direction: clipDirection });
    case "scale":
      return scaleVariants;
    case "fade":
    default:
      return fadeIn({ durationMs, easing, delay, fromY });
  }
}

/**
 * @example
 *   <ScrollReveal>
 *     <p>This fades in on scroll.</p>
 *   </ScrollReveal>
 *
 * @example Masked line reveal — children must be inline
 *   <h2 style={{ overflow: "hidden", display: "block" }}>
 *     <ScrollReveal as="span" variant="mask">
 *       <span style={{ display: "inline-block" }}>A bold idea.</span>
 *     </ScrollReveal>
 *   </h2>
 */
export function ScrollReveal(props: ScrollRevealProps) {
  const {
    children,
    rootMargin = "0px 0px -15% 0px",
    once = true,
    className,
    style,
    as = "div",
    variant = "fade",
  } = props;

  const { ref, hasBeenInView } = useScrollAnimation<HTMLDivElement>({
    rootMargin,
    once,
  });

  const variants = pickVariants(props);

  // Pick the right motion component for the requested element.
  const MotionTag =
    as === "span"
      ? motion.span
      : as === "section"
        ? motion.section
        : as === "article"
          ? motion.article
          : as === "li"
            ? motion.li
            : motion.div;

  // For mask variant, ensure the wrapper clips its child.
  const effectiveStyle: CSSProperties = {
    ...(variant === "mask" ? { display: "inline-block", overflow: "hidden" } : null),
    ...style,
  };

  return (
    <MotionTag
      // `MotionTag` is a union of motion.div / motion.span / motion.section /
      // motion.article / motion.li. The intersection of their ref types is
      // narrower than HTMLDivElement, so we cast at the boundary — the runtime
      // ref attaches to whichever element `as` selected.
      ref={ref as React.Ref<HTMLDivElement & HTMLLIElement & HTMLElement>}
      className={className}
      style={effectiveStyle}
      initial="hidden"
      animate={hasBeenInView ? "show" : "hidden"}
      variants={variants}
    >
      {children}
    </MotionTag>
  );
}
