/**
 * components/cursor/Magnetic.tsx
 *
 * Wrap an interactive element to give it Lusion-style magnetic pull: while the
 * pointer is inside an expanded hit-box, the child translates toward the
 * cursor with a lerped follow. On leave, it returns to rest.
 *
 * The wrapped child must accept a `style` prop (it's transformed via inline
 * style) or be wrapped in a div — we use an inner `<span>` to apply the
 * transform without disturbing the consumer's layout/className.
 */

"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { lerp, prefersReducedMotion } from "@/lib/animations";

export interface MagneticProps {
  children: ReactNode;
  /** Max pull distance in px. Default 18. */
  strength?: number;
  /** Hit-box expansion in px around the element. Default 80. */
  radius?: number;
  className?: string;
}

export function Magnetic({
  children,
  strength = 18,
  radius = 80,
  className,
}: MagneticProps) {
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const innerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (prefersReducedMotion()) return;
    if (window.matchMedia("(hover: none), (pointer: coarse)").matches) return;

    const wrapper = wrapperRef.current;
    const inner = innerRef.current;
    if (!wrapper || !inner) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = 0;
    let active = false;

    const tick = () => {
      currentX = lerp(currentX, targetX, 0.18);
      currentY = lerp(currentY, targetY, 0.18);
      inner.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      if (
        active ||
        Math.abs(currentX - targetX) > 0.05 ||
        Math.abs(currentY - targetY) > 0.05
      ) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const start = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const rect = wrapper.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      // expanded hit-box: rect inflated by `radius`
      const hx = rect.width / 2 + radius;
      const hy = rect.height / 2 + radius;
      if (Math.abs(dx) <= hx && Math.abs(dy) <= hy) {
        active = true;
        // normalize distance vs hit-box, clamp to strength.
        targetX = (dx / hx) * strength;
        targetY = (dy / hy) * strength;
        start();
      } else if (active) {
        active = false;
        targetX = 0;
        targetY = 0;
        start();
      }
    };

    const onLeave = () => {
      active = false;
      targetX = 0;
      targetY = 0;
      start();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      inner.style.transform = "";
    };
  }, [strength, radius]);

  return (
    <span
      ref={wrapperRef}
      className={className}
      style={{ display: "inline-block" }}
    >
      <span
        ref={innerRef}
        style={{
          display: "inline-block",
          willChange: "transform",
          transition: "transform 200ms cubic-bezier(0.16,1,0.3,1)",
        }}
      >
        {children}
      </span>
    </span>
  );
}
