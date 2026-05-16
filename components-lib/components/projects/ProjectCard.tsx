/**
 * components/projects/ProjectCard.tsx
 *
 * Card representation of a project. Used in:
 *   - The home page featured rail (<ProjectsPreview>)
 *   - The gallery grid (<ProjectGallery>)
 *   - The related-projects rail on detail pages
 *
 * Variants:
 *   - default   Standard 4:5 cover, title + meta beneath.
 *   - featured  Taller cover (3:4), larger title, used for hero positions.
 *   - compact   Smaller density for related-projects rail.
 *
 * Hover behavior (per ANIMATION_PATTERNS.md #5):
 *   - Cover image scales 1 → 1.06 over 700ms (expo.out).
 *   - Tags slide upward + fade in.
 *   - Title underline draws left → right.
 */

"use client";

import { motion } from "framer-motion";
import Link from "next/link";

import { Badge } from "@/components/ui/Badge";
import { cardHover, easingTuple, toSeconds, withReducedMotion } from "@/lib/animations";
import type { ProjectSummary } from "@/types";

export type ProjectCardVariant = "default" | "featured" | "compact";

export interface ProjectCardProps {
  project: ProjectSummary;
  /** Visual variant. */
  variant?: ProjectCardVariant;
  /** Index in the parent grid — used for derived stagger when not in a motion container. */
  index?: number;
  /** Override the route this card links to. */
  href?: string;
  /** Class on the outer anchor. */
  className?: string;
}

const variantClasses: Record<ProjectCardVariant, { wrap: string; cover: string; title: string }> = {
  default: {
    wrap: "",
    cover: "aspect-[4/5]",
    title: "text-2xl md:text-3xl",
  },
  featured: {
    wrap: "",
    cover: "aspect-[3/4]",
    title: "text-3xl md:text-5xl",
  },
  compact: {
    wrap: "",
    cover: "aspect-[4/5]",
    title: "text-xl md:text-2xl",
  },
};

/**
 * @example
 *   <ProjectCard project={project} variant="featured" index={0} />
 */
export function ProjectCard({
  project,
  variant = "default",
  href,
  className,
}: ProjectCardProps) {
  const v = variantClasses[variant];
  const linkHref = href ?? `/projects/${project.slug}`;

  return (
    <motion.article
      initial="rest"
      whileHover="hover"
      animate="rest"
      className={[v.wrap, className].filter(Boolean).join(" ")}
    >
      <Link href={linkHref} className="group block focus:outline-none">
        {/* Cover */}
        <div
          className={[
            v.cover,
            "relative overflow-hidden rounded-lg bg-neutral-100",
          ].join(" ")}
        >
          <motion.div
            variants={cardHover.image}
            transition={withReducedMotion({ duration: toSeconds("lg"), ease: easingTuple("out") })}
            className="absolute inset-0"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={project.cover.src}
              alt={project.cover.alt}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </motion.div>

          {/* Accent overlay on hover */}
          <div
            aria-hidden
            className="absolute inset-0 ring-1 ring-transparent group-hover:ring-[#FF6B35]/40 transition-[box-shadow] duration-500 rounded-lg"
          />
        </div>

        {/* Meta */}
        <div className="mt-5 flex flex-col gap-3">
          {/* Tags (animate on parent hover) */}
          {project.tags.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {project.tags.slice(0, 4).map((tag, i) => (
                <motion.li
                  key={tag}
                  variants={cardHover.tag}
                  transition={withReducedMotion({
                    duration: toSeconds("md"),
                    ease: easingTuple("out"),
                    delay: 0.04 * i,
                  })}
                >
                  <Badge>{tag}</Badge>
                </motion.li>
              ))}
            </ul>
          )}

          {/* Title with underline-draw on hover */}
          <h3 className={[v.title, "relative font-semibold tracking-tight text-[#0A0A0B] leading-tight w-fit"].join(" ")}>
            <span>{project.title}</span>
            <span
              aria-hidden
              className="absolute left-0 -bottom-1 h-px w-full bg-[#0A0A0B] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] delay-100"
            />
          </h3>

          <p className="text-sm md:text-base text-neutral-500 max-w-[44ch]">
            {project.description}
          </p>

          <div className="flex items-center justify-between mt-2 text-xs text-neutral-400 uppercase tracking-[0.06em]">
            <span>{project.category}</span>
            <span>{project.year}</span>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}
