/**
 * components/ui/Container.tsx
 *
 * Max-width content wrapper. Centers content and applies responsive gutters.
 *
 * Lives at the design-system primitive layer — no animation, no state.
 * Every section should render its content inside a <Container /> unless it
 * intentionally bleeds to the viewport edge (e.g., hero images, marquees).
 */

import type { ElementType, ReactNode } from "react";

export interface ContainerProps {
  children: ReactNode;
  /**
   * Max content width. Default `"7xl"` (≈1440px) matching the design system.
   * Set to `"full"` for full-bleed containers (no max width, gutters still apply).
   */
  size?: "sm" | "md" | "lg" | "xl" | "2xl" | "7xl" | "full";
  /**
   * Remove inline padding (gutters). Useful when nesting containers.
   */
  flush?: boolean;
  className?: string;
  /** Render as a different element. Default `"div"`. */
  as?: ElementType;
}

const sizeMap: Record<NonNullable<ContainerProps["size"]>, string> = {
  sm: "max-w-2xl",      // 672px
  md: "max-w-4xl",      // 896px
  lg: "max-w-5xl",      // 1024px
  xl: "max-w-6xl",      // 1152px
  "2xl": "max-w-7xl",   // 1280px
  "7xl": "max-w-[1440px]",
  full: "max-w-none",
};

/**
 * @example
 *   <Container>
 *     <h2>Section title</h2>
 *   </Container>
 *
 * @example Full bleed with no max-width but standard gutters
 *   <Container size="full">…</Container>
 */
export function Container({
  children,
  size = "7xl",
  flush = false,
  className,
  as: As = "div",
}: ContainerProps) {
  const widthClass = sizeMap[size];
  // Responsive gutters: 20px mobile / 32px tablet / 64px desktop / 96px xl
  const gutterClass = flush ? "" : "px-5 sm:px-8 md:px-12 lg:px-16 xl:px-24";

  return (
    <As className={[widthClass, gutterClass, "mx-auto w-full", className].filter(Boolean).join(" ")}>
      {children}
    </As>
  );
}
