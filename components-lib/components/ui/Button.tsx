/**
 * components/ui/Button.tsx
 *
 * Brand button primitive.
 *
 * Variants:
 *   - primary    Solid ink-900 background, white text. Hover swaps to orange.
 *   - secondary  Solid orange background, white text. Used sparingly.
 *   - ghost      Transparent with a thin border. Hover lifts to orange.
 *   - link       Inline text with an underline. Hover shifts to orange.
 *
 * Sizes:
 *   - sm 14px padding 12/8       compact density
 *   - md 16px padding 24/16      default
 *   - lg 18px padding 32/20      hero CTAs
 *
 * States:
 *   - loading                    pending indicator + disabled + reduced motion-safe
 *   - disabled                   native disabled affordance
 *
 * Behavior:
 *   - Renders <button> by default.
 *   - Pass `href` to render an <a> with the same look (uses next/link).
 *   - Honors `prefers-reduced-motion`: skips the hover scale.
 */

"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { ComponentProps, MouseEventHandler, ReactNode } from "react";

import { TRANSITIONS, withReducedMotion } from "@/lib/animations";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "link";
export type ButtonSize = "sm" | "md" | "lg";

interface ButtonOwnProps {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Trailing icon node (e.g., an arrow). Rendered inside the button. */
  trailingIcon?: ReactNode;
  /** Leading icon node. */
  leadingIcon?: ReactNode;
  /** Loading state — disables the button and shows a pulsing dot. */
  loading?: boolean;
  /** Full-width within parent (flex/grid item). */
  fullWidth?: boolean;
  className?: string;
}

export interface ButtonAsButtonProps
  extends ButtonOwnProps,
    Omit<ComponentProps<"button">, keyof ButtonOwnProps | "ref"> {
  href?: undefined;
}

export interface ButtonAsLinkProps
  extends ButtonOwnProps,
    Omit<ComponentProps<typeof Link>, keyof ButtonOwnProps | "ref" | "href"> {
  href: string;
  /** Open in a new tab (sets target+rel correctly). */
  external?: boolean;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}

export type ButtonProps = ButtonAsButtonProps | ButtonAsLinkProps;

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[#0A0A0B] text-white hover:bg-[#FF6B35] focus-visible:bg-[#FF6B35] border border-[#0A0A0B] hover:border-[#FF6B35] focus-visible:border-[#FF6B35]",
  secondary:
    "bg-[#FF6B35] text-white hover:bg-[#E5572A] focus-visible:bg-[#E5572A] border border-[#FF6B35] hover:border-[#E5572A]",
  ghost:
    "bg-transparent text-[#0A0A0B] border border-neutral-300 hover:border-[#FF6B35] hover:text-[#FF6B35] focus-visible:border-[#FF6B35] focus-visible:text-[#FF6B35]",
  link:
    "bg-transparent text-[#0A0A0B] hover:text-[#FF6B35] focus-visible:text-[#FF6B35] underline underline-offset-4 px-0 py-0 border-0",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "text-sm px-3 py-2 gap-2",
  md: "text-sm px-6 py-4 gap-3",
  lg: "text-base px-8 py-5 gap-3",
};

function PendingDot() {
  return (
    <span
      aria-hidden
      className="inline-block h-2 w-2 animate-pulse rounded-full bg-current"
    />
  );
}

/**
 * @example
 *   <Button variant="primary" onClick={…}>Start a project</Button>
 *
 * @example Anchor variant — renders next/link under the hood
 *   <Button variant="ghost" href="/projects">View work</Button>
 *
 * @example External link
 *   <Button variant="link" href="https://example.com" external>Read article</Button>
 *
 * @example Loading state
 *   <Button loading>Submitting…</Button>
 */
export function Button(props: ButtonProps) {
  const {
    children,
    variant = "primary",
    size = "md",
    leadingIcon,
    trailingIcon,
    loading = false,
    fullWidth = false,
    className,
  } = props;

  const variantClass = variantClasses[variant];
  const sizeClass = variant === "link" ? "" : sizeClasses[size];
  const widthClass = fullWidth ? "w-full" : "";
  const rounded = variant === "link" ? "" : "rounded-full";

  const baseClasses = [
    "inline-flex items-center justify-center font-medium",
    "transition-colors duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B35] focus-visible:ring-offset-2",
    "disabled:cursor-not-allowed disabled:opacity-50",
    rounded,
    sizeClass,
    variantClass,
    widthClass,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const inner = (
    <>
      {loading ? <PendingDot /> : leadingIcon}
      <span className="inline-flex items-center">{children}</span>
      {trailingIcon}
    </>
  );

  // Render <a> when href provided.
  if ("href" in props && typeof props.href === "string") {
    const { href, external, onClick, ...rest } = props as ButtonAsLinkProps;
    const externalProps = external
      ? { target: "_blank" as const, rel: "noopener noreferrer" }
      : {};

    return (
      <motion.span
        whileHover={loading ? undefined : { scale: 1.02 }}
        whileTap={loading ? undefined : { scale: 0.98 }}
        transition={withReducedMotion(TRANSITIONS.hoverFast)}
        className={fullWidth ? "block w-full" : "inline-block"}
      >
        <Link
          href={href}
          onClick={onClick}
          aria-disabled={loading || undefined}
          className={baseClasses}
          {...externalProps}
          {...(rest as Omit<ComponentProps<typeof Link>, "href">)}
        >
          {inner}
        </Link>
      </motion.span>
    );
  }

  const { type = "button", disabled, ...rest } = props as ButtonAsButtonProps;

  // motion.button overrides drag/gesture handlers (onDrag, onDragStart, onDragEnd,
  // onAnimationStart, etc.) with its own signatures. Strip them from the
  // forwarded native props to avoid type collisions — consumers can use the
  // motion-native handlers via props on the motion component directly.
  const {
    onDrag: _drag,
    onDragStart: _ds,
    onDragEnd: _de,
    onDragEnter: _den,
    onDragExit: _dex,
    onDragLeave: _dl,
    onDragOver: _dov,
    onDrop: _drop,
    onAnimationStart: _as,
    onAnimationEnd: _ae,
    onAnimationIteration: _ai,
    ...buttonRest
  } = rest as ButtonAsButtonProps;

  return (
    <motion.button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      whileHover={loading || disabled ? undefined : { scale: 1.02 }}
      whileTap={loading || disabled ? undefined : { scale: 0.98 }}
      transition={withReducedMotion(TRANSITIONS.hoverFast)}
      className={baseClasses}
      {...buttonRest}
    >
      {inner}
    </motion.button>
  );
}
