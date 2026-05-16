/**
 * lib/content.ts
 *
 * Typed accessors over `content/projects.json` and `content/services.json`.
 *
 * Why a thin wrapper rather than direct JSON imports? Two reasons:
 *   1. **Stable call sites.** When content later moves to a CMS, only this
 *      file changes — page components keep calling `getAllProjects()`.
 *   2. **Type safety.** The JSON files are typed via `as Project[]` here, so
 *      pages get inferred types without each one re-asserting the cast.
 *
 * All exports are synchronous because the data is bundled at build time.
 * If we add CMS reads, callers can be migrated to async one route at a time.
 */

import projectsData from "@/content/projects.json";
import servicesData from "@/content/services.json";

import type {
  Project,
  ProjectCategory,
  ProjectSummary,
  Service,
  Slug,
} from "@/types";

const allProjects = projectsData.projects as Project[];
const allServices = servicesData.services as Service[];

/* =========================================================================
 * Projects
 * =======================================================================*/

export function getAllProjects(): Project[] {
  return allProjects
    .filter((p) => p.status !== "archived")
    .sort((a, b) => b.year - a.year);
}

export function getPublishedProjects(): Project[] {
  return getAllProjects().filter((p) => p.status !== "draft");
}

export function getProjectBySlug(slug: Slug | string): Project | null {
  return allProjects.find((p) => p.slug === slug) ?? null;
}

export function getFeaturedProjects(limit = 6): ProjectSummary[] {
  return getPublishedProjects()
    .filter((p) => p.featured)
    .slice(0, limit)
    .map(toSummary);
}

export function getProjectsByCategory(category: ProjectCategory): ProjectSummary[] {
  return getPublishedProjects()
    .filter((p) => p.category === category)
    .map(toSummary);
}

export function getRelatedProjects(slug: Slug | string, limit = 3): ProjectSummary[] {
  const target = getProjectBySlug(slug);
  if (!target) return [];
  return getPublishedProjects()
    .filter((p) => p.slug !== slug && p.category === target.category)
    .slice(0, limit)
    .map(toSummary);
}

export function getAllProjectSlugs(): string[] {
  return getPublishedProjects().map((p) => p.slug);
}

export function getAllCategories(): ProjectCategory[] {
  const seen = new Set<ProjectCategory>();
  for (const p of getPublishedProjects()) seen.add(p.category);
  return Array.from(seen);
}

function toSummary(p: Project): ProjectSummary {
  return {
    slug: p.slug,
    title: p.title,
    description: p.description,
    category: p.category,
    disciplines: p.disciplines,
    tags: p.tags,
    year: p.year,
    cover: p.cover,
    featured: p.featured,
    accentColor: p.accentColor,
  };
}

/* =========================================================================
 * Services
 * =======================================================================*/

export function getServices(): Service[] {
  return [...allServices].sort((a, b) => a.order - b.order);
}

export function getService(key: Service["key"]): Service | null {
  return allServices.find((s) => s.key === key) ?? null;
}
