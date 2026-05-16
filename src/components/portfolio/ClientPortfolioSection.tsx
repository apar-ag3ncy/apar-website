/**
 * src/components/portfolio/ClientPortfolioSection.tsx
 *
 * One client panel inside the horizontal portfolio. Renders the client's
 * header (name, industry, description) and a horizontal rail of WorkItems.
 *
 * The whole section is one viewport wide (the horizontal-scroll wrapper
 * pins and translates the parent track; each section is just a full-width
 * column inside that track).
 */

"use client";

import { Badge } from "@/components/ui/Badge";
import { Container } from "@/components/ui/Container";
import { WorkItem, type WorkItemModel } from "@/components/portfolio/WorkItem";
import { useWorkItemAnimation } from "@/hooks/useWorkItemAnimation";

export interface ClientModel {
  id: string;
  name: string;
  description: string;
  industry?: string;
  year?: number;
  accentColor?: string;
  work: WorkItemModel[];
}

export interface ClientPortfolioSectionProps {
  client: ClientModel;
  /** Zero-based index of this client in the horizontal track. */
  index: number;
  /** True when the horizontal-scroll's active panel matches this section. */
  isActive?: boolean;
  /**
   * Disable the staggered 3D entrance for items (e.g. for reduced motion
   * or when the WorkItems are inside a pinned context where ScrollTrigger
   * misbehaves).
   */
  disableItemAnimation?: boolean;
}

/**
 * @example
 *   <ClientPortfolioSection client={client} index={0} isActive />
 */
export function ClientPortfolioSection({
  client,
  index,
  isActive = false,
  disableItemAnimation = false,
}: ClientPortfolioSectionProps) {
  const items = useWorkItemAnimation({
    stagger: 0.15,
    disabled: disableItemAnimation,
  });

  const indexLabel = (index + 1).toString().padStart(2, "0");

  return (
    <article
      data-active={isActive || undefined}
      data-client-id={client.id}
      className={[
        // Each panel is one viewport wide so the parent's horizontal pin
        // translates exactly 100vw per client.
        "flex-shrink-0 w-screen h-full",
        "flex flex-col bg-white text-[#0A0A0B]",
      ].join(" ")}
    >
      {/* Header */}
      <header className="flex-shrink-0 pt-12 md:pt-20 pb-8 md:pb-12">
        <Container size="7xl">
          <div className="md:grid md:grid-cols-12 md:gap-8 items-end">
            <div className="md:col-span-7">
              <p className="font-mono text-sm text-neutral-400 tracking-wide mb-4">
                Client {indexLabel}
                {client.industry ? ` · ${client.industry}` : ""}
                {client.year ? ` · ${client.year}` : ""}
              </p>
              <h2 className="font-semibold tracking-[-0.025em] leading-[0.98] text-[clamp(2.5rem,8vw,6rem)]">
                {client.name}
              </h2>
            </div>
            <div className="md:col-span-5 mt-6 md:mt-0">
              <p className="text-lg md:text-xl text-[#2A2A2D] leading-relaxed max-w-[48ch]">
                {client.description}
              </p>
              <div className="mt-4">
                <Badge variant="filled" size="md">
                  {client.work.length} project{client.work.length === 1 ? "" : "s"}
                </Badge>
              </div>
            </div>
          </div>
        </Container>
      </header>

      {/* Work items rail — horizontally scrollable within the panel as a
          fallback for small viewports / reduced-motion users who get a
          vertical layout from the parent. */}
      <div
        ref={(el) => {
          items.containerRef.current = el as HTMLElement | null;
        }}
        className={[
          "flex-1 min-h-0 flex items-center",
          "overflow-x-auto overflow-y-hidden",
          "snap-x snap-mandatory",
        ].join(" ")}
      >
        <Container size="7xl" className="flex gap-6 md:gap-10 py-8 md:py-12 pb-12 md:pb-20">
          {client.work.map((w, i) => (
            <WorkItem
              key={w.id}
              item={w}
              index={i}
              registerRef={items.registerItem}
            />
          ))}
        </Container>
      </div>
    </article>
  );
}
