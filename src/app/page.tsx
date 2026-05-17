/**
 * app/page.tsx — Home (`/`)
 *
 * Server Component. Composes the home page from premium sections built in
 * Steps 1-2 alongside original editorial sections.
 */

import type { Metadata } from "next";

import { CTA } from "@/components/sections/CTA";
import { Hero } from "@/components/sections/Hero";
import { Process } from "@/components/sections/Process";
import { ProjectsPreview } from "@/components/sections/ProjectsPreview";
import { ScrollFlowingLines } from "@/components/sections/ScrollFlowingLines";
import { Services } from "@/components/sections/Services";
import { Stats } from "@/components/sections/Stats";
import { Testimonials } from "@/components/sections/Testimonials";
import Hero3D from "@/components/sections/Hero3D";
import ParallaxGrid from "@/components/sections/ParallaxGrid";

import { getFeaturedProjects, getServices } from "@/lib/content";
import { buildPageMetadata, SITE } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  description: SITE.description,
  path: "/",
});

export default function HomePage() {
  const featured = getFeaturedProjects(4);
  const services = getServices();

  return (
    <>
      <Hero3D />

      <Services
        services={services}
        eyebrow="What we do"
        heading={"Four services,\none discipline."}
        layout="editorial"
      />

      <Stats />

      <ScrollFlowingLines />

      <ProjectsPreview
        id="work"
        projects={featured}
        eyebrow="Recent work"
        heading={"Selected\nprojects."}
        columns={2}
        allHref="/projects"
      />

      <ParallaxGrid />

      <Process />

      <Testimonials />

      <CTA
        eyebrow="Have a brief?"
        heading={"Let's build\nsomething that matters."}
        accentWords={["matters"]}
        body="Two-week sprints, dedicated team, no agency theater."
        primary={{ label: "Start a project", href: "/contact" }}
        secondary={{ label: "View our work", href: "/projects" }}
        theme="dark"
      />
    </>
  );
}
