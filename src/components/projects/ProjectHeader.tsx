/**
 * components/projects/ProjectHeader.tsx
 *
 * Hero block for individual project pages (`/projects/[slug]`).
 *
 * Composition:
 *   - Breadcrumb (Work → project title)
 *   - Title with masked line reveal
 *   - Meta row (year, client, category, disciplines)
 *   - Full-width cover image with clip-path entrance
 *
 * Layout per DESIGN_SYSTEM.md §8: title anchored bottom-left of the upper
 * frame; meta sits right; cover bleeds full width below.
 */

"use client";

import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { TextAnimation } from "@/components/animations/TextAnimation";
import type { Project } from "@/types";

export interface ProjectHeaderProps {
  project: Project;
  /** Whether to render the breadcrumb. Default true. */
  showBreadcrumb?: boolean;
  /** Show the cover image. Default true. */
  showCover?: boolean;
}

/**
 * @example
 *   <ProjectHeader project={project} />
 */
export function ProjectHeader({
  project,
  showBreadcrumb = true,
  showCover = true,
}: ProjectHeaderProps) {
  return (
    <header className="bg-white text-[#0A0A0B] pt-8 md:pt-12">
      <Container size="7xl">
        {showBreadcrumb && (
          <Breadcrumb
            items={[
              { label: "Work", href: "/projects" },
              { label: project.title },
            ]}
            className="mb-12 md:mb-20"
          />
        )}

        <div className="md:grid md:grid-cols-12 md:gap-8 mb-12 md:mb-20">
          {/* Title */}
          <div className="md:col-span-8">
            <TextAnimation
              as="h1"
              text={project.title}
              granularity="line"
              duration="hero"
              accentWords={project.accentColor ? undefined : undefined}
              className="font-semibold tracking-[-0.025em] leading-[0.98] text-[clamp(2.75rem,8vw,6.5rem)]"
            />
            <ScrollReveal variant="fade" fromY={16}>
              <p className="mt-8 max-w-[52ch] text-lg md:text-xl leading-relaxed text-[#2A2A2D]">
                {project.description}
              </p>
            </ScrollReveal>
          </div>

          {/* Meta */}
          <div className="md:col-span-4 md:pl-8 mt-12 md:mt-4 grid grid-cols-2 md:grid-cols-1 gap-6 md:gap-8">
            <MetaItem label="Year" value={project.year.toString()} />
            {project.client && <MetaItem label="Client" value={project.client.name} />}
            <MetaItem label="Category" value={project.category} />
            <div>
              <p className="text-xs uppercase tracking-[0.1em] text-neutral-500 mb-2">
                Disciplines
              </p>
              <ul className="flex flex-wrap gap-2">
                {project.disciplines.map((d) => (
                  <li key={d}>
                    <Badge>{d}</Badge>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Container>

      {/* Cover image bleeds full width */}
      {showCover && project.cover && (
        <ScrollReveal variant="clip" clipDirection="top" durationMs={1100}>
          <div className="w-full overflow-hidden bg-neutral-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={project.cover.src}
              alt={project.cover.alt}
              className="w-full h-auto object-cover"
              decoding="async"
              fetchPriority="high"
              style={{ aspectRatio: aspectToCss(project.cover.aspect ?? "21:9") }}
            />
          </div>
        </ScrollReveal>
      )}
    </header>
  );
}

/* =========================================================================
 * Helpers
 * =======================================================================*/

function MetaItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-[0.1em] text-neutral-500 mb-2">
        {label}
      </p>
      <p className="text-base md:text-lg text-[#0A0A0B] capitalize">{value}</p>
    </div>
  );
}

function aspectToCss(aspect: NonNullable<Project["cover"]["aspect"]>): string {
  const [w, h] = aspect.split(":");
  return `${w} / ${h}`;
}
