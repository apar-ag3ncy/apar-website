/**
 * components/sections/ProjectsPreview.tsx
 *
 * Featured projects rail. All cards share a uniform 3:4 cover aspect for a
 * clean grid (no featured variant). Each card runs its own GSAP ScrollTrigger
 * timeline as it enters the viewport:
 *
 *   - Card lifts in with opacity + y
 *   - Cover image uncovers via a clip-path wipe and pulled-in scale
 *   - Title appears with GSAP SplitText (char-level masked rise)
 *   - Meta (tags + description + footer) fades up after the title
 */

"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Link from "next/link";
import { useEffect, useRef } from "react";

import { Magnetic } from "@/components/cursor/Magnetic";
import { DistortedImage } from "@/components/projects/DistortedImage";
import { WordReveal } from "@/components/animations/WordReveal";
import { BlurFade } from "@/components/magicui/blur-fade";
import { MagicCard } from "@/components/magicui/magic-card";
import { NumberTicker } from "@/components/magicui/number-ticker";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/utils";
import type { ProjectSummary } from "@/types";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText);
}

const PALETTE = {
  orange: "#FF6B35",
  orangeLight: "#FFB088",
  offwhiteBase: "#FAF7F2",
  offwhiteHigh: "#FFFCF8",
  warmInk: "#1A0F08",
} as const;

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
      className="relative py-16 md:pt-12 md:pb-16 lg:pt-16 lg:pb-20 overflow-hidden"
      style={{ background: PALETTE.offwhiteBase, color: PALETTE.warmInk }}
      aria-labelledby="projects-preview-heading"
    >
      <Container size="7xl">
        {/* Header */}
        <div className="md:grid md:grid-cols-12 md:gap-8 mb-10 md:mb-12 items-end">
          <div className="md:col-span-5">
            <BlurFade>
              <p
                className="text-xs uppercase tracking-[0.22em]"
                style={{ color: `${PALETTE.warmInk}80` }}
              >
                {eyebrow}
              </p>
            </BlurFade>
            <span
              aria-hidden
              className="mt-3 block h-px w-16"
              style={{ background: `linear-gradient(to right, ${PALETTE.orange}, transparent)` }}
            />
          </div>
          <div className="md:col-span-7 mt-4 md:mt-0 flex items-end justify-between gap-8">
            <WordReveal
              text={heading}
              as="h2"
              id="projects-preview-heading"
              delay={0.05}
              stagger={0.05}
              className="font-semibold tracking-[-0.01em] leading-[1.05] text-[clamp(2rem,4.4vw,3.25rem)]"
              style={{ color: PALETTE.warmInk }}
            />
            {allHref && (
              <BlurFade delay={0.25}>
                <div className="hidden md:block flex-shrink-0">
                  <Magnetic strength={14} radius={70}>
                    <Link
                      href={allHref}
                      data-cursor-label="View"
                      className="group inline-flex items-center gap-2 text-sm font-medium transition-colors hover:text-[#FF6B35]"
                      style={{ color: PALETTE.warmInk }}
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

        {/* Card grid — uniform 3:4 cards */}
        <div className={cn("grid gap-6 md:gap-8", columnsClass[columns])}>
          {projects.map((p, i) => (
            <ProjectCardMagic key={p.slug} project={p} index={i} />
          ))}
        </div>

        {/* Mobile view-all */}
        {allHref && (
          <div className="md:hidden mt-12">
            <Link
              href={allHref}
              className="inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4 hover:text-[#FF6B35]"
              style={{ color: PALETTE.warmInk }}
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
  index,
}: {
  project: ProjectSummary;
  index: number;
}) {
  const cardRef = useRef<HTMLAnchorElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    const cover = coverRef.current;
    const image = imageRef.current;
    const title = titleRef.current;
    const meta = metaRef.current;
    if (!card || !cover || !image || !title || !meta) return;

    let split: InstanceType<typeof SplitText> | null = null;

    const ctx = gsap.context(() => {
      const run = () => {
        split = new SplitText(title, {
          type: "chars,words",
          charsClass: "split-char inline-block will-change-transform",
          wordsClass:
            "split-word inline-block overflow-hidden align-baseline pb-[0.08em] -mb-[0.08em]",
        });

        gsap.set(card, { autoAlpha: 0, y: 100 });
        gsap.set(cover, { clipPath: "inset(100% 0% 0% 0%)" });
        gsap.set(image, { scale: 1.15 });
        gsap.set(split.chars, { yPercent: 110, opacity: 0 });
        gsap.set(meta, { opacity: 0, y: 24 });

        gsap
          .timeline({
            delay: index * 0.05,
            defaults: { ease: "power3.out" },
            scrollTrigger: {
              trigger: card,
              start: "top 85%",
              end: "top 45%",
              toggleActions: "play none none reverse",
            },
          })
          .to(card, { autoAlpha: 1, y: 0, duration: 1.1 }, 0)
          .to(cover, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2 }, 0.05)
          .to(image, { scale: 1, duration: 1.6, ease: "power2.out" }, 0.05)
          .to(
            split.chars,
            { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.022 },
            0.3,
          )
          .to(meta, { opacity: 1, y: 0, duration: 0.9 }, 0.55);
      };

      if (typeof document !== "undefined" && document.fonts) {
        document.fonts.ready.then(run);
      } else {
        run();
      }
    }, card);

    return () => {
      split?.revert();
      ctx.revert();
    };
  }, [index]);

  return (
    <Link
      ref={cardRef}
      href={`/projects/${project.slug}`}
      className="group relative block focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B35] focus-visible:ring-offset-4 rounded-2xl will-change-[transform,opacity]"
    >
      <MagicCard className="rounded-2xl">
        <div
          ref={coverRef}
          className="relative overflow-hidden rounded-2xl"
          style={{ background: PALETTE.offwhiteHigh }}
        >
          <div className="aspect-[3/4] relative overflow-hidden">
            <div ref={imageRef} className="absolute inset-0 h-full w-full">
              <DistortedImage
                src={project.cover.src}
                alt={project.cover.alt}
                className="absolute inset-0 h-full w-full transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
              />
            </div>
            <div
              aria-hidden
              className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 pointer-events-none"
              style={{
                background: `linear-gradient(to top, ${PALETTE.warmInk}55, transparent 60%)`,
              }}
            />
          </div>
        </div>
      </MagicCard>

      {/* Meta */}
      <div ref={metaRef} className="mt-4 flex flex-col gap-2.5">
        {project.tags.length > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {project.tags.slice(0, 4).map((tag) => (
              <li
                key={tag}
                className="inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium uppercase tracking-[0.08em] transition-colors group-hover:border-[#FF6B35]/40"
                style={{
                  borderColor: `${PALETTE.warmInk}1A`,
                  color: `${PALETTE.warmInk}80`,
                }}
              >
                {tag}
              </li>
            ))}
          </ul>
        )}

        <h3
          ref={titleRef}
          className="text-2xl md:text-4xl relative w-fit font-semibold tracking-tight leading-tight"
          style={{ color: PALETTE.warmInk }}
        >
          {project.title}
        </h3>

        <p
          className="text-sm md:text-base max-w-[44ch]"
          style={{ color: `${PALETTE.warmInk}80` }}
        >
          {project.description}
        </p>

        <div
          className="flex items-center justify-between mt-1.5 text-xs uppercase tracking-[0.1em]"
          style={{ color: `${PALETTE.warmInk}55` }}
        >
          <span>{project.category}</span>
          <span className="tabular-nums">
            <NumberTicker value={project.year} />
          </span>
        </div>
      </div>
    </Link>
  );
}
