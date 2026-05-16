/**
 * types/index.ts
 *
 * Minimal type stub used by the component library. This is a SUBSET of the
 * full catalog in architecture-blueprint/TYPESCRIPT_TYPES.ts — only what the
 * 15 components in this bundle actually consume.
 *
 * When the full type system lands (per the architecture blueprint), this file
 * should be replaced by the split files under `src/types/`. Until then, this
 * keeps the components self-contained.
 */

/* =========================================================================
 * Branding helpers
 * =======================================================================*/

export type Url = string;
export type Slug = string;

/* =========================================================================
 * Project
 * =======================================================================*/

export type ProjectCategory = "branding" | "marketing" | "digital" | "ai";

export type ProjectDiscipline =
  | "concept"
  | "web"
  | "design"
  | "development"
  | "3d"
  | "animation"
  | "strategy"
  | "ai";

export interface ProjectImage {
  src: Url;
  alt: string;
  width: number;
  height: number;
  blurDataURL?: string;
  aspect?: "4:5" | "3:2" | "16:9" | "21:9" | "1:1";
  caption?: string;
}

export interface ProjectMetric {
  label: string;
  value: string;
  detail?: string;
}

export interface ProjectClient {
  name: string;
  logo?: Url;
  industry?: string;
}

export interface Project {
  slug: Slug;
  title: string;
  description: string;
  longDescription?: string;
  category: ProjectCategory;
  disciplines: ProjectDiscipline[];
  tags: string[];
  year: number;
  client?: ProjectClient;
  metrics?: ProjectMetric[];
  cover: ProjectImage;
  gallery?: ProjectImage[];
  featured: boolean;
  status?: "draft" | "published" | "archived";
  accentColor?: `#${string}`;
}

/** Card-friendly slice used by ProjectCard, ProjectGallery, ProjectsPreview. */
export type ProjectSummary = Pick<
  Project,
  | "slug"
  | "title"
  | "description"
  | "category"
  | "disciplines"
  | "tags"
  | "year"
  | "cover"
  | "featured"
  | "accentColor"
>;

/* =========================================================================
 * Service
 * =======================================================================*/

export type ServiceKey = ProjectCategory;

export interface Service {
  key: ServiceKey;
  title: string;
  tagline: string;
  description: string;
  capabilities: string[];
  /** Project slugs related to this service. */
  relatedProjects?: Slug[];
  /** Display order on the grid. */
  order: number;
  /** Optional accent override. */
  accentColor?: `#${string}`;
}
