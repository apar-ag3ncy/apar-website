/**
 * app/page.tsx — Home (`/`)
 *
 * Server Component. Reads content via `lib/content` and composes the home
 * page from sections. Pages own composition; sections own layout + motion.
 */

import type { Metadata } from "next";

import { CTA } from "@/components/sections/CTA";
import { Hero } from "@/components/sections/Hero";
import { Process } from "@/components/sections/Process";
import { ProjectsPreview } from "@/components/sections/ProjectsPreview";
import { Services } from "@/components/sections/Services";
import { Stats } from "@/components/sections/Stats";
import { Testimonials } from "@/components/sections/Testimonials";

import { getFeaturedProjects, getServices } from "@/lib/content";
import { buildPageMetadata, SITE } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  // Home keeps the base title — no per-page suffix.
  description: SITE.description,
  path: "/",
});

export default function HomePage() {
  const featured = getFeaturedProjects(4);
  const services = getServices();

  return (
    <>
      <Hero
        eyebrow="An Apar studio"
        headline={"Bold Ideas,\nBrought to Life."}
        accentWords={["Ideas"]}
        body={SITE.description}
        cta={{ label: "View our work", href: "/projects" }}
      />

      <Services
        services={services}
        eyebrow="What we do"
        heading={"Four services,\none discipline."}
        layout="editorial"
      />

      <Stats />

      <ProjectsPreview
        id="work"
        projects={featured}
        eyebrow="Recent work"
        heading={"Selected\nprojects."}
        columns={3}
        allHref="/projects"
      />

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
