/**
 * app/portfolio/page.tsx — Portfolio (`/portfolio`)
 *
 * Horizontal-scroll portfolio driven by GSAP ScrollTrigger.
 * Mobile + reduced-motion users get a vertical-stack fallback automatically
 * (handled inside <HorizontalScroll>).
 */

import type { Metadata } from "next";

import { HorizontalScroll } from "@/components/portfolio/HorizontalScroll";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Portfolio",
  description:
    "Selected client work — an interactive horizontal scroll through the studios we've built for.",
  path: "/portfolio",
});

export const dynamic = "force-static";

export default function PortfolioPage() {
  return <HorizontalScroll />;
}
