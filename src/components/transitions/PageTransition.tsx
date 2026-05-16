/**
 * components/transitions/PageTransition.tsx
 *
 * Lusion-style route transition. On every navigation, Next 16's template.tsx
 * remounts this component, which:
 *   1. Starts with a full-screen black overlay covering the new page.
 *   2. Slides the overlay up off-screen with an inOut ease, revealing content.
 *   3. Simultaneously fades + translates the page content in from below.
 *
 * AnimatePresence isn't used — template.tsx already gives us mount-on-route
 * semantics, so a one-shot Framer Motion animation is sufficient.
 *
 * Reduced motion: overlay never paints, content renders immediately.
 */

"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

const overlayVariants = {
  initial: { y: "0%" },
  animate: { y: "-100%" },
};

const contentVariants = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
};

export function PageTransition({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <>{children}</>;
  }

  return (
    <>
      <motion.div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[9990] bg-[#0A0A0B] origin-bottom"
        variants={overlayVariants}
        initial="initial"
        animate="animate"
        transition={{ duration: 1.0, ease: [0.87, 0, 0.13, 1], delay: 0.05 }}
      />
      <motion.div
        variants={contentVariants}
        initial="initial"
        animate="animate"
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.5 }}
      >
        {children}
      </motion.div>
    </>
  );
}
