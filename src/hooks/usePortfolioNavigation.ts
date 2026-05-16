/**
 * src/hooks/usePortfolioNavigation.ts
 *
 * Mirrors the active portfolio client to the URL via ?client=…, without
 * triggering a full route change.
 */

"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

export interface UsePortfolioNavigationOptions {
  clientIds: string[];
  paramName?: string;
  disabled?: boolean;
}

export interface UsePortfolioNavigationResult {
  activeClientId: string | null;
  activeIndex: number;
  setActiveClient: (id: string | null) => void;
  setActiveIndex: (index: number) => void;
}

export function usePortfolioNavigation(
  opts: UsePortfolioNavigationOptions,
): UsePortfolioNavigationResult {
  const { clientIds, paramName = "client", disabled = false } = opts;
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const initialId = searchParams?.get(paramName) ?? null;
  const [activeClientId, setActiveClientIdState] = useState<string | null>(initialId);

  useEffect(() => {
    const next = searchParams?.get(paramName) ?? null;
    setActiveClientIdState(next);
  }, [searchParams, paramName]);

  const writeUrl = useCallback(
    (next: string | null) => {
      if (disabled) return;
      const params = new URLSearchParams(searchParams?.toString() ?? "");
      if (next === null) params.delete(paramName);
      else params.set(paramName, next);
      const qs = params.toString();
      const target = qs ? `${pathname}?${qs}` : pathname;
      router.replace(target, { scroll: false });
    },
    [router, pathname, searchParams, paramName, disabled],
  );

  const setActiveClient = useCallback(
    (id: string | null) => {
      if (id !== null && !clientIds.includes(id)) return;
      setActiveClientIdState(id);
      writeUrl(id);
    },
    [clientIds, writeUrl],
  );

  const setActiveIndex = useCallback(
    (index: number) => {
      if (index < 0 || index >= clientIds.length) return;
      const id = clientIds[index] ?? null;
      setActiveClient(id);
    },
    [clientIds, setActiveClient],
  );

  const activeIndex =
    activeClientId === null ? -1 : clientIds.indexOf(activeClientId);

  return { activeClientId, activeIndex, setActiveClient, setActiveIndex };
}
