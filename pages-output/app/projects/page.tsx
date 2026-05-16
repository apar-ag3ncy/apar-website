/**
 * app/projects/page.tsx — Projects gallery (`/projects`)
 *
 * Server Component. Reads every published project and hands them to the
 * client-side <ProjectGallery /> which owns filter state + URL sync.
 *
 * SEO: static metadata. Filter state is reflected in `?category=` but the
 * canonical URL is `/projects` — we don't want six near-identical pages indexed.
 */

import type { Metadata } from "next";

import { ProjectGallery } from "@/components/projects/ProjectGallery";
import { Container } from "@/components/ui/Container";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { TextAnimation } from "@/components/animations/TextAnimation";

import { getAllCategories, getPublishedProjects } from "@/lib/content";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Work",
  description:
    "Selected projects across branding, marketing, digital, and AI — recent work from Apar.",
  path: "/projects",
});

// Static at build time. No revalidation needed for JSON content.
export const dynamic = "force-static";

export default function ProjectsIndexPage() {
  const projects = getPublishedProjects();
  const categories = getAllCategories();

  return (
    <>
      {/* Page header */}
      <section className="bg-white pt-24 md:pt-40 pb-12 md:pb-20">
        <Container size="7xl">
          <ScrollReveal variant="fade" fromY={16}>
            <p className="text-xs uppercase tracking-[0.1em] text-neutral-500">
              Work
            </p>
          </ScrollReveal>

          <TextAnimation
            as="h1"
            text={"Every project,\nin one place."}
            granularity="line"
            duration="hero"
            className="mt-6 font-semibold tracking-[-0.025em] leading-[0.98] text-[clamp(2.75rem,8vw,6rem)] text-[#0A0A0B]"
          />

          <ScrollReveal variant="fade" fromY={24}>
            <p className="mt-8 max-w-[52ch] text-lg md:text-xl leading-relaxed text-[#2A2A2D]">
              Filter by service to see how a single discipline shows up across
              very different problems.
            </p>
          </ScrollReveal>
        </Container>
      </section>

      <ProjectGallery
        projects={projects}
        categories={categories.length > 0 ? categories : undefined}
        columns={3}
      />
    </>
  );
}
