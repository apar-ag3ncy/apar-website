/**
 * app/template.tsx — Route-scoped wrapper that remounts on each navigation.
 *
 * Next 16 keys this by route, so the inner <PageTransition> animation fires
 * fresh on every page change. Layout owns persistent chrome; this owns
 * per-navigation motion.
 */

import type { ReactNode } from "react";

import { PageTransition } from "@/components/transitions/PageTransition";

export default function Template({ children }: { children: ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}
