/**
 * components/sections/ProjectsPreview.tsx
 *
 * Featured projects rail for the home page.
 *
 * Renders a 1/2/3-column grid of <ProjectCard>s with staggered scroll-in.
 * The component receives an already-filtered list of project summaries from
 * its parent (server component) — it does not filter or fetch itself.
 *
 * Per DESIGN_SYSTEM.md §8: section opener uses an eyebrow + heading split
 * across the 12-column grid (eyebrow left col 1–5, heading col 6–12).
 */

"use client";

import { motion } from "framer-motion";
import Link from "next/link";

import { ProjectCard } from "@/components/projects/ProjectCard";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { TextAnimation } from "@/components/animations/TextAnimation";
import { fadeIn, staggerContainer } from "@/lib/animations";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import type { ProjectSummary } from "@/types";

export interface ProjectsPreviewProps {
  /** Project summaries to render. Filter / limit in the parent. */
  projects: ProjectSummary[];
  /** Eyebrow label above the heading. */
  eyebrow?: string;
  /** Section heading. Use `\n` to force line breaks. */
  heading?: string;
  /** Number of columns at desktop breakpoint. Default 3. */
  columns?: 1 | 2 | 3;
  /** Optional "View all" link target. */
  allHref?: string;
  /** Section id, for nav anchors. */
  id?: string;
}

const columnsClass: Record<1 | 2 | 3, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 md:grid-cols-2",
  3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
};

/**
 * @example
 *   <ProjectsPreview
 *     projects={featured}
 *     eyebrow="Recent work"
 *     heading={"Selected\nprojects."}
 *     allHref="/projects"
 *   />
 */
export function ProjectsPreview({
  projects,
  eyebrow = "Recent work",
  heading = "Selected\nprojects.",
  columns = 3,
  allHref = "/projects",
  id,
}: ProjectsPreviewProps) {
  const { ref, hasBeenInView } = useScrollAnimation<HTMLDivElement>({
    rootMargin: "0px 0px -15% 0px",
  });

  if (projects.length === 0) return null;

  return (
    <section
      id={id}
      className="bg-white text-[#0A0A0B] py-24 md:py-40"
      aria-labelledby="projects-preview-heading"
    >
      <Container size="7xl">
        {/* Header — asymmetric eyebrow + heading per design system §8 */}
        <div className="md:grid md:grid-cols-12 md:gap-8 mb-16 md:mb-24 items-end">
          <div className="md:col-span-5">
            <ScrollReveal variant="fade" fromY={16}>
              <p className="text-xs uppercase tracking-[0.1em] text-neutral-500">
                {eyebrow}
              </p>
            </ScrollReveal>
          </div>
          <div className="md:col-span-7 mt-4 md:mt-0 flex items-end justify-between gap-8">
            <TextAnimation
              as="h2"
              text={heading}
              granularity="line"
              duration="xl"
              className="font-semibold tracking-[-0.01em] leading-[1.05] text-[clamp(2.25rem,5vw,3.5rem)] text-[#0A0A0B]"
            />
            {allHref && (
              <div className="hidden md:block flex-shrink-0">
                <Button variant="ghost" size="sm" href={allHref}>
                  View all
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Card grid */}
        <motion.div
          ref={ref}
          variants={staggerContainer({ stagger: "loose" })}
          initial="hidden"
          animate={hasBeenInView ? "show" : "hidden"}
          className={["grid gap-8 md:gap-12", columnsClass[columns]].join(" ")}
        >
          {projects.map((p, i) => (
            <motion.div key={p.slug} variants={fadeIn({ fromY: 60 })}>
              <ProjectCard project={p} index={i} variant={i === 0 && columns > 1 ? "featured" : "default"} />
            </motion.div>
          ))}
        </motion.div>

        {/* Mobile-only "View all" — desktop variant lives in the header */}
        {allHref && (
          <div className="md:hidden mt-12">
            <Link
              href={allHref}
              className="inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4 hover:text-[#FF6B35]"
            >
              View all projects
            </Link>
          </div>
        )}
      </Container>
    </section>
  );
}
