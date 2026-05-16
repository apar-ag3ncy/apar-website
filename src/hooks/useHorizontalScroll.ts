/**
 * src/hooks/useHorizontalScroll.ts
 *
 * Hook wrapping setupHorizontalScroll. Owns refs, derives active panel,
 * exposes navigation callbacks.
 */

"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { setupHorizontalScroll } from "@/lib/gsap-animations";
import {
  refreshScrollTrigger,
  registerPlugins,
} from "@/utilities/scrollTrigger-config";

export interface UseHorizontalScrollOptions {
  panelCount: number;
  changeThreshold?: number;
  onClientReached?: (index: number) => void;
  onPortfolioComplete?: () => void;
  disabled?: boolean;
}

export interface UseHorizontalScrollResult {
  wrapperRef: React.RefObject<HTMLElement | null>;
  trackRef: React.RefObject<HTMLDivElement | null>;
  clientIndex: number;
  refresh: () => void;
}

export function useHorizontalScroll(
  opts: UseHorizontalScrollOptions,
): UseHorizontalScrollResult {
  const {
    panelCount,
    changeThreshold = 0.85,
    onClientReached,
    onPortfolioComplete,
    disabled = false,
  } = opts;

  const wrapperRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const indexProxy = useRef({ current: 0, lastFired: -1 });
  const [clientIndex, setClientIndex] = useState(0);

  const onClientReachedRef = useRef(onClientReached);
  const onPortfolioCompleteRef = useRef(onPortfolioComplete);
  useEffect(() => {
    onClientReachedRef.current = onClientReached;
    onPortfolioCompleteRef.current = onPortfolioComplete;
  });

  useEffect(() => {
    if (disabled) return;
    if (typeof window === "undefined") return;

    const wrapper = wrapperRef.current;
    const track = trackRef.current;
    if (!wrapper || !track) return;

    registerPlugins();

    const cleanup = setupHorizontalScroll({
      wrapper,
      track,
      changeThreshold,
      onPanelChange(idx) {
        if (idx !== indexProxy.current.current) {
          indexProxy.current.current = idx;
          setClientIndex(idx);
          if (idx !== indexProxy.current.lastFired) {
            indexProxy.current.lastFired = idx;
            onClientReachedRef.current?.(idx);
          }
        }
      },
      onComplete() {
        onPortfolioCompleteRef.current?.();
      },
    });

    return cleanup;
  }, [panelCount, changeThreshold, disabled]);

  const refresh = useCallback(() => {
    refreshScrollTrigger();
  }, []);

  return { wrapperRef, trackRef, clientIndex, refresh };
}
