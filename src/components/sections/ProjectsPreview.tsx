/**
 * components/sections/ProjectsPreview.tsx
 *
 * Featured projects rail. Rebuilt with shadcn + Magic UI primitives.
 *
 * The home-page project cards have a more animated treatment than the gallery
 * cards on /projects — mouse-tracked glow (MagicCard), border-beam on the
 * featured card, and BlurFade staggered reveal.
 *
 * Prop signature is unchanged so page.tsx is untouched.
 */

"use client";

import Link from "next/link";

import { Magnetic } from "@/components/cursor/Magnetic";
import { DistortedImage } from "@/components/projects/DistortedImage";
import { WordReveal } from "@/components/animations/WordReveal";
import { BlurFade } from "@/components/magicui/blur-fade";
import { BorderBeam } from "@/components/magicui/border-beam";
import { MagicCard } from "@/components/magicui/magic-card";
import { NumberTicker } from "@/components/magicui/number-ticker";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/utils";
import type { ProjectSummary } from "@/types";

export interface ProjectsPreviewProps {
  projects: ProjectSummary[];
  eyebrow?: string;
  heading?: string;
  columns?: 1 | 2 | 3;
  allHref?: string;
  id?: string;
}

const columnsClass: Record<1 | 2 | 3, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 md:grid-cols-2",
  3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
};

export function ProjectsPreview({
  projects,
  eyebrow = "Recent work",
  heading = "Selected\nprojects.",
  columns = 3,
  allHref = "/projects",
  id,
}: ProjectsPreviewProps) {
  if (projects.length === 0) return null;

  return (
    <section
      id={id}
      className="relative bg-white text-[#0A0A0B] py-24 md:py-40"
      aria-labelledby="projects-preview-heading"
    >
      <Container size="7xl">
        {/* Header */}
        <div className="md:grid md:grid-cols-12 md:gap-8 mb-16 md:mb-24 items-end">
          <div className="md:col-span-5">
            <BlurFade>
              <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">
                {eyebrow}
              </p>
            </BlurFade>
          </div>
          <div className="md:col-span-7 mt-4 md:mt-0 flex items-end justify-between gap-8">
            <WordReveal
              text={heading}
              as="h2"
              id="projects-preview-heading"
              delay={0.05}
              stagger={0.05}
              className="font-semibold tracking-[-0.01em] leading-[1.05] text-[clamp(2.25rem,5vw,3.5rem)] text-[#0A0A0B]"
            />
            {allHref && (
              <BlurFade delay={0.25}>
                <div className="hidden md:block flex-shrink-0">
                  <Magnetic strength={14} radius={70}>
                    <Link
                      href={allHref}
                      data-cursor-label="View"
                      className="group inline-flex items-center gap-2 text-sm font-medium text-[#0A0A0B] transition-colors hover:text-[#FF6B35]"
                    >
                      View all
                      <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                    </Link>
                  </Magnetic>
                </div>
              </BlurFade>
            )}
          </div>
        </div>

        {/* Card grid */}
        <div className={cn("grid gap-8 md:gap-10", columnsClass[columns])}>
          {projects.map((p, i) => (
            <BlurFade key={p.slug} delay={0.05 * i} yOffset={32}>
              <ProjectCardMagic
                project={p}
                variant={i === 0 && columns > 1 ? "featured" : "default"}
                isFirst={i === 0}
              />
            </BlurFade>
          ))}
        </div>

        {/* Mobile view-all */}
        {allHref && (
          <div className="md:hidden mt-12">
            <Link
              href={allHref}
              className="inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4 hover:text-[#FF6B35]"
            >
              View all projects →
            </Link>
          </div>
        )}
      </Container>
    </section>
  );
}

function ProjectCardMagic({
  project,
  variant,
  isFirst,
}: {
  project: ProjectSummary;
  variant: "default" | "featured";
  isFirst: boolean;
}) {
  const coverAspect = variant === "featured" ? "aspect-[3/4]" : "aspect-[4/5]";
  const titleSize = variant === "featured" ? "text-3xl md:text-5xl" : "text-2xl md:text-3xl";

  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group relative block focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B35] focus-visible:ring-offset-4 rounded-2xl"
    >
      <MagicCard className="rounded-2xl">
        <div className="relative overflow-hidden rounded-2xl bg-neutral-100">
          {isFirst && <BorderBeam size={260} duration={11} colorFrom="#FF6B35" colorTo="#FFB088" />}
          <div className={cn(coverAspect, "relative overflow-hidden")}>
            <DistortedImage
              src={project.cover.src}
              alt={project.cover.alt}
              className="absolute inset-0 h-full w-full transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B]/30 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100 pointer-events-none"
            />
          </div>
        </div>
      </MagicCard>

      {/* Meta */}
      <div className="mt-5 flex flex-col gap-3">
        {project.tags.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {project.tags.slice(0, 4).map((tag) => (
              <li
                key={tag}
                className="inline-flex items-center rounded-full border border-neutral-200 px-2 py-0.5 text-[11px] font-medium uppercase tracking-[0.08em] text-neutral-500 transition-colors group-hover:border-[#FF6B35]/40 group-hover:text-[#0A0A0B]"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}

        <h3
          className={cn(
            titleSize,
            "relative w-fit font-semibold tracking-tight text-[#0A0A0B] leading-tight",
          )}
        >
          <span>{project.title}</span>
          <span
            aria-hidden
            className="absolute left-0 -bottom-1 h-px w-full origin-left scale-x-0 bg-[#0A0A0B] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] delay-100 group-hover:scale-x-100"
          />
        </h3>

        <p className="text-sm md:text-base text-neutral-500 max-w-[44ch]">
          {project.description}
        </p>

        <div className="flex items-center justify-between mt-2 text-xs text-neutral-400 uppercase tracking-[0.08em]">
          <span>{project.category}</span>
          <span className="tabular-nums">
            <NumberTicker value={project.year} />
          </span>
        </div>
      </div>
    </Link>
  );
}
