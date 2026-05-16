/**
 * src/components/portfolio/HorizontalScroll.tsx
 *
 * Main container for the GSAP horizontal-scroll portfolio.
 *
 *   - Reads clients from src/content/portfolio-data.json.
 *   - Renders one <ClientPortfolioSection> per client in a wide track.
 *   - Pins the wrapper while the track translates left via GSAP ScrollTrigger.
 *   - Mirrors the active client to the URL via ?client=… (no reload).
 *   - Shows a "return home" panel at the end with an action that pulls the
 *     track back to start.
 *
 * Reduced-motion / mobile fallback: the horizontal scroll is disabled and
 * the clients render as a vertical stack instead.
 */

"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import portfolioData from "@/content/portfolio-data.json";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { ClientPortfolioSection, type ClientModel } from "@/components/portfolio/ClientPortfolioSection";
import { useHorizontalScroll } from "@/hooks/useHorizontalScroll";
import { usePortfolioNavigation } from "@/hooks/usePortfolioNavigation";
import { usePrefersReducedMotion, useWindowSize } from "@/hooks/useWindowSize";
import { createReturnHomeAnimation } from "@/lib/gsap-animations";

const CLIENTS = (portfolioData.clients as ClientModel[]) ?? [];

export interface HorizontalScrollProps {
  /** Override clients (useful for previewing). Defaults to the JSON content. */
  clients?: ClientModel[];
}

/**
 * @example In an app/portfolio/page.tsx
 *   import { HorizontalScroll } from "@/components/portfolio/HorizontalScroll";
 *   export default function PortfolioPage() {
 *     return <HorizontalScroll />;
 *   }
 */
export function HorizontalScroll({ clients = CLIENTS }: HorizontalScrollProps) {
  const reducedMotion = usePrefersReducedMotion();
  const { isMobile, isReady } = useWindowSize();
  const useFallback = reducedMotion || isMobile;

  const clientIds = useMemo(() => clients.map((c) => c.id), [clients]);

  const nav = usePortfolioNavigation({ clientIds, disabled: !isReady });

  const scroll = useHorizontalScroll({
    panelCount: clients.length + 1, // +1 for the return-home panel
    onClientReached(idx) {
      if (idx < clients.length) {
        nav.setActiveIndex(idx);
      } else {
        nav.setActiveClient(null);
      }
    },
    disabled: useFallback,
  });

  // Vertical (fallback) renders all clients stacked.
  if (useFallback) {
    return (
      <div className="bg-white">
        {clients.map((client, i) => (
          <div key={client.id} className="min-h-screen flex flex-col">
            <ClientPortfolioSection
              client={client}
              index={i}
              isActive={nav.activeIndex === i}
              disableItemAnimation={reducedMotion}
            />
          </div>
        ))}
        <ReturnHomePanel onReturn={null} fallback />
      </div>
    );
  }

  return (
    <section
      ref={scroll.wrapperRef as React.RefObject<HTMLElement>}
      className="relative h-screen overflow-hidden bg-white"
      aria-label="Portfolio horizontal scroll"
    >
      <div
        ref={scroll.trackRef}
        className="flex h-full will-change-transform"
        // Track width = number of viewport-wide panels (clients + 1 for return home).
        style={{ width: `${(clients.length + 1) * 100}vw` }}
      >
        {clients.map((client, i) => (
          <ClientPortfolioSection
            key={client.id}
            client={client}
            index={i}
            isActive={scroll.clientIndex === i}
          />
        ))}
        <ReturnHomePanel
          onReturn={() => {
            const wrapper = scroll.wrapperRef.current;
            const track = scroll.trackRef.current;
            if (wrapper && track) {
              createReturnHomeAnimation({ wrapper, track });
              nav.setActiveClient(null);
            }
          }}
          fallback={false}
        />
      </div>

      {/* Panel indicator dots — pure UI, no scroll interaction. */}
      <PortfolioProgress count={clients.length} activeIndex={scroll.clientIndex} />
    </section>
  );
}

/* =========================================================================
 * Return-home panel (final panel of the horizontal track)
 * =======================================================================*/

function ReturnHomePanel({
  onReturn,
  fallback,
}: {
  onReturn: (() => void) | null;
  fallback: boolean;
}) {
  return (
    <article
      className={[
        fallback ? "min-h-screen" : "flex-shrink-0 w-screen h-full",
        "flex items-center bg-[#0A0A0B] text-white",
      ].join(" ")}
    >
      <Container size="7xl">
        <p className="font-mono text-sm text-neutral-400 tracking-wide mb-6">
          End of portfolio
        </p>
        <h2 className="font-semibold tracking-[-0.025em] leading-[0.98] text-[clamp(2.5rem,8vw,6rem)] max-w-[16ch]">
          That's the work — for now.
        </h2>
        <p className="mt-8 max-w-[52ch] text-lg md:text-xl leading-relaxed text-neutral-300">
          We're booking briefs through the season. If you'd like to start a
          conversation, write to the studio.
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Button variant="secondary" size="lg" href="mailto:hello@apar.studio">
            Email the studio
          </Button>
          {onReturn && (
            <Button variant="ghost" size="lg" onClick={onReturn}>
              Back to the start
            </Button>
          )}
        </div>
      </Container>
    </article>
  );
}

/* =========================================================================
 * Progress indicator — small dots at the bottom of the viewport
 * =======================================================================*/

function PortfolioProgress({ count, activeIndex }: { count: number; activeIndex: number }) {
  // We use local state to avoid prop changes triggering layout shifts.
  const [highlight, setHighlight] = useState(activeIndex);
  const lastRef = useRef(activeIndex);
  useEffect(() => {
    if (lastRef.current !== activeIndex) {
      lastRef.current = activeIndex;
      setHighlight(activeIndex);
    }
  }, [activeIndex]);

  return (
    <div
      aria-hidden
      className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 z-10"
    >
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className={[
            "block h-px transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
            i === highlight ? "w-10 bg-[#FF6B35]" : "w-5 bg-neutral-300",
          ].join(" ")}
        />
      ))}
    </div>
  );
}
