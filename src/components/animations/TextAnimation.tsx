/**
 * components/animations/TextAnimation.tsx
 *
 * Text reveals — line, word, or character granularity.
 *
 * Implementation notes:
 *   - We split the source `text` ourselves rather than using GSAP's SplitText
 *     (not installed). For lines we split on `\n`; for words on whitespace;
 *     for characters per Unicode grapheme via Intl.Segmenter (with a regex
 *     fallback for browsers that don't support it — currently Firefox <125).
 *   - The DOM is structured as: <wrapper> { <line-mask> { <line> } } </wrapper>
 *     so masked line reveals work out of the box.
 *   - Animation kicks off on font-ready + in-view (the most reliable signal
 *     to avoid FOUT-driven layout jumps).
 *
 * Accessibility:
 *   - The original text is exposed via `aria-label` on the wrapper.
 *   - Inner shards are `aria-hidden` so screen readers read the label only.
 *   - When the user prefers reduced motion, the wrapper renders the full text
 *     without splitting or animating.
 */

"use client";

import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";

import { STAGGERS, easingTuple, toSeconds } from "@/lib/animations";
import type { DurationName, EasingName, StaggerName } from "@/lib/animations";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { usePrefersReducedMotion } from "@/hooks/useWindowSize";

export type TextAnimationGranularity = "line" | "word" | "char";

export interface TextAnimationProps {
  /** Source text. Use `\n` to force line breaks for `granularity="line"`. */
  text: string;
  /** Split granularity. Default `"line"`. */
  granularity?: TextAnimationGranularity;
  /** Stagger token between sibling shards. Default `"default"` (0.06s). */
  stagger?: StaggerName | number;
  /** Per-shard duration token. Default `"xl"` (900ms). */
  duration?: DurationName | number;
  /** Easing token. Default `"out"` (expo.out). */
  easing?: EasingName;
  /** Delay in seconds before the first shard plays. */
  delay?: number;
  /** Trigger source. `"in-view"` (default) or `"mount"`. */
  trigger?: "in-view" | "mount";
  /** Render the wrapper as. Use a semantic heading or `"span"` for inline. */
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "span";
  /** Class on the outer wrapper. */
  className?: string;
  /** Inline style on the outer wrapper. */
  style?: CSSProperties;
  /** Highlight matched substrings in brand orange via `--apar-accent` CSS var. */
  accentWords?: string[];
  /** Trigger viewport offset for `in-view`. */
  rootMargin?: string;
}

/* =========================================================================
 * Splitter helpers
 * =======================================================================*/

function splitLines(text: string): string[] {
  // Caller may pre-break with `\n`. Otherwise treat the whole string as one
  // line and let CSS wrap naturally. (True per-rendered-line splitting requires
  // measuring layout, which is not worth the complexity for our use cases.)
  return text.split(/\r?\n/).filter((l) => l.length > 0);
}

function splitWords(text: string): string[] {
  return text.split(/\s+/).filter(Boolean);
}

function splitChars(text: string): string[] {
  // Prefer Intl.Segmenter so emoji + complex scripts stay intact.
  // Fallback to Array.from which handles surrogate pairs correctly.
  if (typeof Intl !== "undefined" && typeof Intl.Segmenter === "function") {
    const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return Array.from(segmenter.segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

function tokensFor(text: string, granularity: TextAnimationGranularity): string[] {
  switch (granularity) {
    case "line":
      return splitLines(text);
    case "word":
      return splitWords(text);
    case "char":
    default:
      return splitChars(text);
  }
}

/* =========================================================================
 * Component
 * =======================================================================*/

export function TextAnimation({
  text,
  granularity = "line",
  stagger = "default",
  duration = "xl",
  easing = "out",
  delay = 0,
  trigger = "in-view",
  as = "h2",
  className,
  style,
  accentWords,
  rootMargin = "0px 0px -15% 0px",
}: TextAnimationProps) {
  const reducedMotion = usePrefersReducedMotion();

  // We delay animation until web fonts are ready to prevent metric-shift
  // mid-animation. On the server, assume ready.
  const [fontsReady, setFontsReady] = useState<boolean>(typeof document === "undefined");
  useEffect(() => {
    if (typeof document === "undefined" || !("fonts" in document)) {
      setFontsReady(true);
      return;
    }
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (!cancelled) setFontsReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Use the scroll hook for `in-view` mode. For `mount`, we treat as always
  // ready once fonts have loaded.
  const { ref, hasBeenInView } = useScrollAnimation<HTMLElement>({
    rootMargin,
    once: true,
    disabled: trigger === "mount",
  });

  const tokens = useMemo(() => tokensFor(text, granularity), [text, granularity]);
  const staggerSec = typeof stagger === "number" ? stagger : STAGGERS[stagger];
  const durationSec = toSeconds(duration);
  const ease = easingTuple(easing);

  // Decide whether to play.
  const shouldPlay =
    fontsReady && (trigger === "mount" ? true : hasBeenInView);

  // Reduced-motion short-circuit: render the raw text, no splitting.
  if (reducedMotion) {
    return wrapElement(as, {
      ref: ref as React.Ref<HTMLElement>,
      className,
      style,
      "aria-label": text,
      children: text,
    });
  }

  const containerVariants = {
    hidden: {},
    show: {
      transition: { staggerChildren: staggerSec, delayChildren: delay },
    },
  };

  const itemVariants = {
    hidden: { y: "110%", skewY: 4, opacity: 0 },
    show: {
      y: "0%",
      skewY: 0,
      opacity: 1,
      transition: { duration: durationSec, ease },
    },
  };

  const inner = tokens.map((token, i) => {
    const isAccent = accentWords?.some((w) => w.toLowerCase() === token.toLowerCase());
    const color = isAccent ? "var(--apar-accent, #FF6B35)" : undefined;
    // For words/chars we render inline; lines get a block-level mask.
    if (granularity === "line") {
      return (
        <span
          key={i}
          aria-hidden
          style={{ display: "block", overflow: "hidden" }}
        >
          <motion.span
            variants={itemVariants}
            style={{ display: "block", color, willChange: "transform" }}
          >
            {token}
          </motion.span>
        </span>
      );
    }
    return (
      <span
        key={i}
        aria-hidden
        style={{ display: "inline-block", overflow: "hidden" }}
      >
        <motion.span
          variants={itemVariants}
          style={{ display: "inline-block", color, willChange: "transform" }}
        >
          {token}
          {granularity === "word" ? " " : null}
        </motion.span>
      </span>
    );
  });

  return wrapElement(as, {
    ref: ref as React.Ref<HTMLElement>,
    className,
    style,
    "aria-label": text,
    children: (
      <motion.span
        initial="hidden"
        animate={shouldPlay ? "show" : "hidden"}
        variants={containerVariants}
        style={{ display: "inline" }}
      >
        {inner}
      </motion.span>
    ),
  });
}

/* =========================================================================
 * Polymorphic element wrapper (kept simple — Framer Motion adds enough
 * weight without us pulling in a polymorphic-props library).
 * =======================================================================*/

type WrapElProps = {
  ref?: React.Ref<HTMLElement>;
  className?: string;
  style?: CSSProperties;
  "aria-label"?: string;
  children: React.ReactNode;
};

function wrapElement(
  as: NonNullable<TextAnimationProps["as"]>,
  props: WrapElProps,
): React.ReactElement {
  // The wrapper attaches a ref typed as Ref<HTMLElement>, but JSX intrinsic
  // elements have narrower ref types (HTMLHeadingElement / HTMLParagraphElement).
  // We cast at the boundary — the runtime contract is identical.
  const p = props as React.HTMLAttributes<HTMLElement> & {
    ref?: React.Ref<HTMLElement>;
    "aria-label"?: string;
  };
  switch (as) {
    case "h1":
      return <h1 {...(p as React.HTMLAttributes<HTMLHeadingElement>)} ref={p.ref as React.Ref<HTMLHeadingElement>} />;
    case "h2":
      return <h2 {...(p as React.HTMLAttributes<HTMLHeadingElement>)} ref={p.ref as React.Ref<HTMLHeadingElement>} />;
    case "h3":
      return <h3 {...(p as React.HTMLAttributes<HTMLHeadingElement>)} ref={p.ref as React.Ref<HTMLHeadingElement>} />;
    case "h4":
      return <h4 {...(p as React.HTMLAttributes<HTMLHeadingElement>)} ref={p.ref as React.Ref<HTMLHeadingElement>} />;
    case "p":
      return <p {...(p as React.HTMLAttributes<HTMLParagraphElement>)} ref={p.ref as React.Ref<HTMLParagraphElement>} />;
    case "span":
      return <span {...(p as React.HTMLAttributes<HTMLSpanElement>)} ref={p.ref as React.Ref<HTMLSpanElement>} />;
  }
}
