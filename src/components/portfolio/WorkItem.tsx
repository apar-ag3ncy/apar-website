/**
 * src/components/portfolio/WorkItem.tsx
 *
 * Individual project card inside a ClientPortfolioSection.
 *
 *   - Square media on top (384×384 at desktop, fluid on mobile)
 *   - Title below
 *   - Category badge
 *   - Hover: overlay with description (orange tint, fades in)
 *
 * Drives its 3D entrance via `useWorkItemAnimation` — the parent owns the
 * hook and passes a ref via `registerItem`. We accept a `registerRef`
 * callback so the parent can drive both the entrance and the hover.
 */

"use client";

import { useRef, useEffect } from "react";

import { Badge } from "@/components/ui/Badge";

export interface WorkItemModel {
  id: string;
  title: string;
  category: string;
  description: string;
  image: string;
}

export interface WorkItemProps {
  item: WorkItemModel;
  /**
   * Optional callback to register this item with a parent
   * `useWorkItemAnimation` hook. The parent passes the registerItem
   * function down; WorkItem calls it on mount/unmount.
   */
  registerRef?: (index: number, el: HTMLElement | null) => void;
  /** Zero-based index in the parent grid. */
  index?: number;
  /** Class applied to the outer article. */
  className?: string;
}

/**
 * @example
 *   const items = useWorkItemAnimation();
 *   work.map((w, i) => (
 *     <WorkItem
 *       key={w.id}
 *       item={w}
 *       index={i}
 *       registerRef={items.registerItem}
 *     />
 *   ));
 */
export function WorkItem({
  item,
  registerRef,
  index = 0,
  className,
}: WorkItemProps) {
  const articleRef = useRef<HTMLElement | null>(null);

  // Forward our DOM ref to the parent's animation hook on mount.
  useEffect(() => {
    if (!registerRef) return;
    registerRef(index, articleRef.current);
    return () => registerRef(index, null);
  }, [registerRef, index]);

  return (
    <article
      ref={articleRef}
      className={[
        "group relative flex-shrink-0",
        // 384px square on desktop, fluid on smaller screens.
        "w-72 sm:w-80 md:w-96",
        "snap-start",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="relative aspect-square overflow-hidden rounded-lg bg-neutral-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.image}
          alt={item.title}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
          width={768}
          height={768}
        />

        {/* Hover overlay with description */}
        <div
          className={[
            "absolute inset-0 flex flex-col justify-end p-6",
            "bg-gradient-to-t from-[#0A0A0B]/85 via-[#0A0A0B]/40 to-transparent",
            "opacity-0 group-hover:opacity-100 transition-opacity duration-500",
            "pointer-events-none",
          ].join(" ")}
        >
          <p className="text-sm md:text-base text-white leading-relaxed max-w-[40ch]">
            {item.description}
          </p>
        </div>

        {/* Category badge — top-left, always visible */}
        <div className="absolute top-4 left-4">
          <Badge variant="solid" size="sm">
            {item.category}
          </Badge>
        </div>
      </div>

      <header className="mt-4 flex items-baseline justify-between gap-4">
        <h3 className="text-xl md:text-2xl font-semibold tracking-tight text-[#0A0A0B] leading-tight">
          {item.title}
        </h3>
      </header>
    </article>
  );
}
