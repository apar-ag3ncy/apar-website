/**
 * components/animations/WordReveal.tsx
 *
 * Lusion-style line-and-word masked reveal. The headline is split on `\n` for
 * lines, each line split on whitespace for words. Each word sits inside a
 * line-level clipping mask (overflow:hidden) and translates up from 110% with
 * a slight skew when the element enters the viewport.
 *
 * Words matching `accentWords` (case-insensitive, punctuation-stripped) are
 * wrapped in <AuroraText> so the brand-gradient treatment composes cleanly
 * with the reveal — the Aurora text animates as a single unit inside its mask.
 *
 * Implementation:
 *   - One IntersectionObserver per instance via useScrollAnimation.
 *   - Per-word transition with staggered delay; pure CSS to avoid mounting
 *     a framer-motion subtree for every word (cheaper at large word counts).
 */

"use client";

import type { CSSProperties, ReactNode } from "react";

import { AuroraText } from "@/components/magicui/aurora-text";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { easingCss } from "@/lib/animations";
import { cn } from "@/lib/utils";

export interface WordRevealProps {
  /** Source text. `\n` forces a line break. */
  text: string;
  /** Words to render via AuroraText. Case-insensitive, punctuation-stripped. */
  accentWords?: string[];
  /** Tag to render as. */
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "span";
  /** Stagger between words, in seconds. Default 0.05. */
  stagger?: number;
  /** Per-word transition duration, in ms. Default 900. */
  durationMs?: number;
  /** Delay before the first word, in seconds. Default 0. */
  delay?: number;
  className?: string;
  style?: CSSProperties;
  id?: string;
  /** When true (default), waits for in-view before playing. */
  trigger?: "in-view" | "mount";
}

export function WordReveal({
  text,
  accentWords,
  as: Tag = "h2",
  stagger = 0.05,
  durationMs = 900,
  delay = 0,
  className,
  style,
  id,
  trigger = "in-view",
}: WordRevealProps) {
  const { ref, hasBeenInView } = useScrollAnimation<HTMLElement>({
    once: true,
    rootMargin: "0px 0px -10% 0px",
    disabled: trigger === "mount",
  });

  const accentSet = new Set((accentWords ?? []).map((w) => w.toLowerCase()));
  const play = trigger === "mount" || hasBeenInView;
  const ease = easingCss("out");

  // Pre-tokenize so each animated word gets a stable, monotonic index across
  // all lines. Use reduce to avoid mutating a counter mid-render.
  const tokenizedLines = text
    .split(/\r?\n/)
    .map((line) => line.split(/(\s+)/).filter((t) => t.length > 0))
    .reduce<{ lines: { tok: string; isWord: boolean; order: number }[][]; count: number }>(
      (acc, lineTokens) => {
        const annotated = lineTokens.reduce<{
          out: { tok: string; isWord: boolean; order: number }[];
          count: number;
        }>(
          (lineAcc, tok) => {
            const isWord = !/^\s+$/.test(tok);
            return {
              out: [...lineAcc.out, { tok, isWord, order: isWord ? lineAcc.count : -1 }],
              count: lineAcc.count + (isWord ? 1 : 0),
            };
          },
          { out: [], count: acc.count },
        );
        return { lines: [...acc.lines, annotated.out], count: annotated.count };
      },
      { lines: [], count: 0 },
    ).lines;

  return (
    <Tag
      ref={ref as unknown as React.Ref<HTMLHeadingElement>}
      id={id}
      aria-label={text}
      className={className}
      style={style}
    >
      {tokenizedLines.map((lineTokens, lineIndex) => (
        <span
          key={lineIndex}
          aria-hidden
          className="block overflow-hidden pb-[0.1em] -mb-[0.1em]"
        >
          {lineTokens.map(({ tok, isWord, order }, i) => {
            if (!isWord) return <span key={i}>{tok}</span>;
            const clean = tok.replace(/[^a-zA-Z']/g, "").toLowerCase();
            const isAccent = accentSet.has(clean);
            const wordDelay = delay + order * stagger;
            const inner: ReactNode = isAccent ? (
              <AuroraText className="font-semibold">{tok}</AuroraText>
            ) : (
              tok
            );
            return (
              <span
                key={i}
                className="inline-block will-change-transform"
                style={{
                  transform: play ? "translateY(0) skewY(0deg)" : "translateY(110%) skewY(4deg)",
                  opacity: play ? 1 : 0,
                  transition: `transform ${durationMs}ms ${ease} ${wordDelay}s, opacity ${durationMs}ms ${ease} ${wordDelay}s`,
                }}
              >
                {inner}
              </span>
            );
          })}
        </span>
      ))}
    </Tag>
  );
}

// Compatibility helper for headings that should fit on tight lines.
export function tightHeadingClass(extra?: string) {
  return cn(
    "font-semibold tracking-[-0.025em] leading-[0.98] text-[#0A0A0B]",
    extra,
  );
}
