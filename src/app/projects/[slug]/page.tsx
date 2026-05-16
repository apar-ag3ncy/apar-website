/**
 * app/projects/[slug]/page.tsx — Project detail (`/projects/[slug]`)
 *
 * Server Component. Reads the project by slug, renders the detail page from
 * <ProjectHeader>, body copy, gallery, metrics, related projects, and a CTA.
 *
 * Next.js 16 specifics:
 *   - `params` is async (Promise<{ slug: string }>) — must be awaited.
 *   - `generateStaticParams` pre-renders every published slug at build time.
 *   - `notFound()` from `next/navigation` returns the closest not-found.tsx.
 *
 * The route segment is `[slug]` (not `[id]`) to match the type system —
 * `Project.slug` is the stable identifier; `id` would shadow no real field.
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CTA } from "@/components/sections/CTA";
import { ProjectHeader } from "@/components/projects/ProjectHeader";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { TextAnimation } from "@/components/animations/TextAnimation";

import {
  getAllProjectSlugs,
  getProjectBySlug,
  getRelatedProjects,
} from "@/lib/content";
import { buildProjectMetadata } from "@/lib/seo";
import { ProjectCard } from "@/components/projects/ProjectCard";

interface PageParams {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  return getAllProjectSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageParams): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) {
    return { title: "Project not found — Apar" };
  }
  return buildProjectMetadata(project);
}

export const dynamic = "force-static";

export default async function ProjectDetailPage({ params }: PageParams) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const related = getRelatedProjects(slug, 3);

  return (
    <>
      <ProjectHeader project={project} />

      {/* Body copy + metrics */}
      <section className="bg-white py-20 md:py-32">
        <Container size="7xl">
          <div className="md:grid md:grid-cols-12 md:gap-16">
            {/* Long description */}
            <div className="md:col-span-7">
              <ScrollReveal variant="fade" fromY={24}>
                <p className="text-xs uppercase tracking-[0.1em] text-neutral-500 mb-4">
                  Approach
                </p>
              </ScrollReveal>
              <TextAnimation
                as="p"
                text={project.longDescription ?? project.description}
                granularity="line"
                duration="lg"
                className="text-xl md:text-2xl leading-relaxed text-[#0A0A0B] max-w-[64ch]"
              />
            </div>

            {/* Metrics rail */}
            {project.metrics && project.metrics.length > 0 && (
              <aside className="md:col-span-5 mt-16 md:mt-0 md:pl-12 md:border-l md:border-neutral-200">
                <ScrollReveal variant="fade" fromY={16}>
                  <p className="text-xs uppercase tracking-[0.1em] text-neutral-500 mb-8">
                    Results
                  </p>
                </ScrollReveal>
                <ul className="flex flex-col gap-10">
                  {project.metrics.map((m) => (
                    <li key={m.label}>
                      <ScrollReveal variant="fade" fromY={16}>
                        <p className="text-5xl md:text-6xl font-semibold tracking-[-0.02em] text-[#FF6B35]">
                          {m.value}
                        </p>
                        <p className="mt-3 text-sm uppercase tracking-[0.06em] text-neutral-500">
                          {m.label}
                        </p>
                        {m.detail && (
                          <p className="mt-1 text-sm text-neutral-400">{m.detail}</p>
                        )}
                      </ScrollReveal>
                    </li>
                  ))}
                </ul>
              </aside>
            )}
          </div>
        </Container>
      </section>

      {/* Gallery */}
      {project.gallery && project.gallery.length > 0 && (
        <section className="bg-white pb-20 md:pb-32">
          <Container size="7xl">
            <div className="flex flex-col gap-8 md:gap-16">
              {project.gallery.map((img, i) => (
                <ScrollReveal key={i} variant="clip" clipDirection="top" durationMs={1100}>
                  <figure className="overflow-hidden rounded-lg bg-neutral-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.src}
                      alt={img.alt}
                      width={img.width}
                      height={img.height}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-auto object-cover"
                      style={{ aspectRatio: `${img.width} / ${img.height}` }}
                    />
                    {img.caption && (
                      <figcaption className="mt-3 text-sm text-neutral-500">
                        {img.caption}
                      </figcaption>
                    )}
                  </figure>
                </ScrollReveal>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* Disciplines + tags footer */}
      <section className="bg-white border-t border-neutral-200 py-16 md:py-24">
        <Container size="7xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <p className="text-xs uppercase tracking-[0.1em] text-neutral-500 mb-3">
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
            <div>
              <p className="text-xs uppercase tracking-[0.1em] text-neutral-500 mb-3">
                Tags
              </p>
              <ul className="flex flex-wrap gap-2">
                {project.tags.map((t) => (
                  <li key={t}>
                    <Badge variant="filled">{t}</Badge>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </section>

      {/* Related projects */}
      {related.length > 0 && (
        <section className="bg-white py-20 md:py-32 border-t border-neutral-200">
          <Container size="7xl">
            <p className="text-xs uppercase tracking-[0.1em] text-neutral-500 mb-12">
              Related work
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
              {related.map((p, i) => (
                <ProjectCard key={p.slug} project={p} index={i} variant="compact" />
              ))}
            </div>
          </Container>
        </section>
      )}

      <CTA
        eyebrow="Next project"
        heading={"Have a similar\nproblem?"}
        body="We're booking briefs through the season. Send us a note — we'll come back with a point of view."
        primary={{ label: "Start a project", href: "/contact" }}
        secondary={{ label: "View more work", href: "/projects" }}
        theme="light"
      />
    </>
  );
}
