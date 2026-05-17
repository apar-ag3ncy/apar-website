/**
 * components/layout/Layout.tsx
 *
 * Client-side root wrapper. Sets up:
 *   - Lenis smooth-scroll (with reduced-motion bypass)
 *   - The fixed <Navigation> at the top
 *   - The <Footer> at the bottom
 *
 * This is NOT Next.js's `app/layout.tsx` — that file is a Server Component
 * that owns <html>/<body>. Layout.tsx is a Client Component that wraps a
 * route's content and provides browser-only features (Lenis).
 *
 * Usage in Next.js 16:
 *
 *   // src/app/layout.tsx (server)
 *   import { Layout } from "@/components/layout/Layout";
 *   export default function RootLayout({ children }) {
 *     return (
 *       <html lang="en">
 *         <body>
 *           <Layout>{children}</Layout>
 *         </body>
 *       </html>
 *     );
 *   }
 *
 * Or per-route — keep the root layout slim and apply `<Layout>` only inside
 * the marketing route group.
 */

"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

import { CustomCursor } from "@/components/cursor/CustomCursor";
import { Navigation } from "@/components/layout/Navigation";
import type { NavigationProps } from "@/components/layout/Navigation";
import { Footer } from "@/components/layout/Footer";
import type { FooterProps } from "@/components/layout/Footer";
import { prefersReducedMotion } from "@/lib/animations";

export interface LayoutProps {
  children: ReactNode;
  /** Props forwarded to <Navigation>. Pass `null` to omit the nav. */
  nav?: NavigationProps | null;
  /** Props forwarded to <Footer>. Pass `null` to omit the footer. */
  footer?: FooterProps | null;
  /** Disable Lenis smooth-scroll. */
  disableSmoothScroll?: boolean;
}

/**
 * @example
 *   <Layout
 *     nav={{ logo: <span>apar.</span> }}
 *     footer={{ tagline: "Bold Ideas, Brought to Life." }}
 *   >
 *     {children}
 *   </Layout>
 */
export function Layout({
  children,
  nav,
  footer,
  disableSmoothScroll = false,
}: LayoutProps) {
  // Lenis smooth-scroll setup. Mounted once for the life of the layout.
  useEffect(() => {
    if (disableSmoothScroll) return;
    if (typeof window === "undefined") return;
    if (prefersReducedMotion()) return;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      autoRaf: false,
    });

    // Bridge: Lenis notifies GSAP ScrollTrigger on each scroll tick
    lenis.on("scroll", ScrollTrigger.update);

    // Drive Lenis from GSAP's ticker for frame-perfect sync
    const tickFn = (time: number) => { lenis.raf(time * 1000); };
    gsap.ticker.add(tickFn);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tickFn);
      lenis.destroy();
    };
  }, [disableSmoothScroll]);

  return (
    <div className="flex min-h-screen flex-col">
      <CustomCursor />
      {nav !== null && <Navigation {...(nav ?? {})} />}
      <main className="flex-1 pt-16 md:pt-20">{children}</main>
      {footer !== null && <Footer {...(footer ?? {})} />}
    </div>
  );
}
