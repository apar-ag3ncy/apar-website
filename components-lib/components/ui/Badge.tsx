/**
 * components/ui/Badge.tsx
 *
 * Compact category / metadata pill. Used for project tags, service categories,
 * status indicators. No animation — animated by parents (e.g., ProjectCard's
 * tag-slide on hover).
 *
 * Visual treatment per DESIGN_SYSTEM.md §6.3:
 *   - outline (default): thin border, ink-500 text
 *   - filled:            orange-50 tint, orange-800 text
 *   - solid:             solid brand orange, white text (use sparingly)
 */

import type { ReactNode } from "react";

export type BadgeVariant = "outline" | "filled" | "solid";
export type BadgeSize = "sm" | "md";

export interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  outline: "border border-neutral-300 text-neutral-500 bg-transparent",
  filled: "border border-transparent bg-[#FFF1EB] text-[#8C2F12]",
  solid: "border border-transparent bg-[#FF6B35] text-white",
};

const sizeClasses: Record<BadgeSize, string> = {
  sm: "px-2 py-0.5 text-[11px] tracking-[0.06em]",
  md: "px-3 py-1 text-xs tracking-[0.06em]",
};

/**
 * @example Tag-style metadata
 *   <Badge>web</Badge>
 *
 * @example Filled badge for a featured marker
 *   <Badge variant="filled">Featured</Badge>
 *
 * @example Solid (use sparingly — reserved for highlights)
 *   <Badge variant="solid" size="md">New</Badge>
 */
export function Badge({ children, variant = "outline", size = "sm", className }: BadgeProps) {
  return (
    <span
      className={[
        "inline-flex items-center rounded-full font-medium uppercase",
        "whitespace-nowrap leading-none",
        sizeClasses[size],
        variantClasses[variant],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </span>
  );
}
