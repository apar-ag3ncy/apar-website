/**
 * components/ui/Card.tsx
 *
 * Base card primitive with hover effects. Used directly for content cards,
 * and as the foundation for ProjectCard.
 *
 * Variants:
 *   - default   White surface, hairline border, lifts on hover
 *   - elevated  Subtle bg, no border — used inside dark sections
 *   - flat      No border / no hover — when card-like spacing is enough
 *
 * Hover treatment (default + elevated):
 *   - Subtle scale (1 → 1.01)
 *   - Border / surface tint shifts toward orange
 *
 * Use the polymorphic `as` prop to render as <a>, <article>, etc.
 */

"use client";

import { motion } from "framer-motion";
import type { ElementType, ReactNode } from "react";

import { TRANSITIONS, withReducedMotion } from "@/lib/animations";

export type CardVariant = "default" | "elevated" | "flat";

export interface CardProps {
  children: ReactNode;
  variant?: CardVariant;
  /** Disable hover animation. */
  noHover?: boolean;
  /** Force the cursor to pointer (use when the card is interactive). */
  interactive?: boolean;
  className?: string;
  /** Render as a specific element. Default `"div"`. */
  as?: ElementType;
  /** Optional click handler — when present, the wrapper becomes role="button". */
  onClick?: () => void;
}

const variantClasses: Record<CardVariant, string> = {
  default: "bg-white border border-neutral-200 hover:border-[#FF6B35]",
  elevated: "bg-[#F2F2F3] border border-transparent hover:bg-white",
  flat: "bg-transparent border-0",
};

/**
 * @example Basic card
 *   <Card>
 *     <Card.Body>
 *       <h3>Card title</h3>
 *       <p>Body</p>
 *     </Card.Body>
 *   </Card>
 *
 * @example Interactive card (anchor)
 *   <Card as="a" href="/projects/x" interactive>…</Card>
 */
export function Card({
  children,
  variant = "default",
  noHover = false,
  interactive = false,
  className,
  as = "div",
  onClick,
}: CardProps) {
  const MotionAs = motion(as as ElementType);
  const hoverScale = noHover || variant === "flat" ? undefined : 1.01;

  return (
    <MotionAs
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      whileHover={hoverScale ? { scale: hoverScale } : undefined}
      transition={withReducedMotion(TRANSITIONS.hoverFast)}
      className={[
        "rounded-lg overflow-hidden",
        "transition-colors duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
        interactive ? "cursor-pointer" : "",
        variantClasses[variant],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </MotionAs>
  );
}

/* =========================================================================
 * Composable slots
 *
 * These are simple style wrappers — not React.Children-clever. Compose them
 * in the order you want them rendered.
 * =======================================================================*/

export interface CardMediaProps {
  children: ReactNode;
  /** Tailwind aspect-ratio utility, e.g. "aspect-[4/5]". */
  aspect?: string;
  className?: string;
}

/** Media slot — image or video container with overflow:hidden. */
Card.Media = function CardMedia({
  children,
  aspect = "aspect-[4/5]",
  className,
}: CardMediaProps) {
  return (
    <div className={[aspect, "relative overflow-hidden bg-neutral-100", className].filter(Boolean).join(" ")}>
      {children}
    </div>
  );
};

export interface CardBodyProps {
  children: ReactNode;
  className?: string;
}

/** Body slot — applies standard inner padding. */
Card.Body = function CardBody({ children, className }: CardBodyProps) {
  return (
    <div className={["p-6 md:p-8 flex flex-col gap-3", className].filter(Boolean).join(" ")}>
      {children}
    </div>
  );
};

export interface CardFooterProps {
  children: ReactNode;
  className?: string;
}

/** Footer slot — bottom-aligned content (metadata, action). */
Card.Footer = function CardFooter({ children, className }: CardFooterProps) {
  return (
    <div
      className={[
        "px-6 md:px-8 py-4 border-t border-neutral-100",
        "flex items-center justify-between gap-3",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </div>
  );
};
