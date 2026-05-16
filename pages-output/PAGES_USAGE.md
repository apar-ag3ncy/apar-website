# PAGES_USAGE.md

> Complete page set for the Apar Next.js 16 website — 5 routes, typed content layer, sample data, SEO metadata builders. Designed to be dropped into the project once the animation library (`animations-lib/`) and component library (`components-lib/`) are in place.

---

## 1. What's in the bundle

```
pages-output/
├── PAGES_USAGE.md                       ← this file
├── app/
│   ├── layout.tsx                       Root layout (server)
│   ├── page.tsx                         Home (/)
│   ├── projects/
│   │   ├── page.tsx                     Gallery (/projects)
│   │   └── [slug]/
│   │       └── page.tsx                 Project detail (/projects/[slug])
│   └── about/
│       └── page.tsx                     About (/about)
├── content/
│   ├── projects.json                    6 sample projects across all 4 categories
│   └── services.json                    4 service entries (branding/marketing/digital/ai)
└── lib/
    ├── content.ts                       Typed accessors over the JSON files
    └── seo.ts                           buildPageMetadata + buildProjectMetadata
```

**Prerequisites.** Both `animations-lib/` and `components-lib/` must already be copied into `src/` before this bundle works:

- `src/lib/animations.ts`, `src/lib/three-helpers.ts`
- `src/hooks/useScrollAnimation.ts`, `src/hooks/useWindowSize.ts`
- `src/components/animations/*`
- `src/components/{ui,layout,sections,projects}/*`
- `src/types/index.ts`

The `animations-lib/` bundle is already in place. The `components-lib/` bundle has been written but not yet copied into `src/` — see step 2.

---

## 2. Integration — copy into `src/` and `app/`

```bash
# From apar-website/, ensure component library is in src/ first:
mkdir -p src/types src/components/{ui,layout,sections,projects}
cp -R components-lib/types/index.ts            src/types/
cp components-lib/components/ui/*.tsx           src/components/ui/
cp components-lib/components/layout/*.tsx       src/components/layout/
cp components-lib/components/sections/*.tsx     src/components/sections/
cp components-lib/components/projects/*.tsx     src/components/projects/

# Then the pages bundle:
mkdir -p src/content src/app/projects/\[slug\] src/app/about

cp pages-output/content/*.json                  src/content/
cp pages-output/lib/*.ts                        src/lib/
cp pages-output/app/layout.tsx                  src/app/layout.tsx        # overwrites starter
cp pages-output/app/page.tsx                    src/app/page.tsx          # overwrites starter
cp pages-output/app/projects/page.tsx           src/app/projects/page.tsx
cp pages-output/app/projects/\[slug\]/page.tsx src/app/projects/\[slug\]/page.tsx
cp pages-output/app/about/page.tsx              src/app/about/page.tsx
```

After this, `npm run dev` should boot the site at `localhost:3000` with four working routes.

**Files overwritten:** `src/app/layout.tsx` and `src/app/page.tsx` from the Next.js starter. The new layout preserves Geist fonts and the `globals.css` import; only the body chrome changes (now wrapped in `<Layout>`).

---

## 3. Route map

| Route | File | Type | Notes |
|---|---|---|---|
| `/` | `src/app/page.tsx` | server / static | Home — Hero + Services + featured rail + CTA |
| `/projects` | `src/app/projects/page.tsx` | server / static | Gallery with client-side filter |
| `/projects/[slug]` | `src/app/projects/[slug]/page.tsx` | server / static | `generateStaticParams` pre-renders every published slug |
| `/about` | `src/app/about/page.tsx` | server / static | Team + brand story + services + CTA |

**Rendering.** Every page exports `export const dynamic = "force-static"`. Content is local JSON; pages are pre-rendered at build time. When `lib/content.ts` later switches to a CMS, the rendering strategy can change route-by-route without touching components.

---

## 4. The `[slug]` vs `[id]` decision

The prompt said `app/projects/[id]/page.tsx`. The bundle uses `[slug]` instead. Reason:

- `Project.slug` is the stable identifier in `src/types/index.ts`.
- The component library (`<ProjectCard>`, `<ProjectGallery>`, `<ProjectHeader>`) already routes via `slug`.
- Using `[id]` would create a mismatch where `params.id` is read but everywhere downstream it's called `slug` — friction with no benefit.

If you prefer `[id]`, rename the folder and update three lines in `app/projects/[slug]/page.tsx` (the destructure, generateStaticParams, and generateMetadata params). No other changes required.

---

## 5. Next.js 16 specifics observed in this bundle

1. **`params` is async.** Both `generateMetadata` and the page component itself receive `params: Promise<{ slug: string }>` and must `await` it before reading fields. This is enforced by Next 16 — synchronous access throws.
2. **`generateStaticParams` returns a plain array** of param objects. It is **not** affected by the async change.
3. **`data-scroll-behavior="smooth"`** on `<html>` in `app/layout.tsx`. Next.js 16 no longer overrides `scroll-behavior` on navigation by default; this attribute restores the snappy route-change scroll-reset behavior.
4. **`viewport` is its own export** in Next 16 (not part of `metadata`). The bundle exports `viewport` separately from `metadata` to follow the new convention.
5. **No `next lint` in `package.json`.** Next 16 removed the wrapper; this project already uses ESLint directly. The bundle does not introduce lint scripts.

---

## 6. Content model

The bundle ships **6 sample projects** spanning all four service categories:

| Slug | Category | Year | Featured |
|---|---|---|---|
| `oryzo-ai-platform` | ai | 2025 | yes |
| `voltaire-books` | branding | 2025 | yes |
| `northwind-wallet` | digital | 2024 | yes |
| `karst-coffee` | marketing | 2024 | yes |
| `pendulum-studio` | digital | 2024 | no |
| `atlas-wear` | branding | 2023 | no |

All cover and gallery images use [placehold.co](https://placehold.co) URLs in brand colors. Swap them for real assets when client work is licensed.

**Adding a project:** edit `src/content/projects.json` and add a new entry following the shape in `src/types/index.ts` (`Project`). No code changes required — the gallery, related projects, and detail pages all pick it up at the next build.

**Adding a service category:** the `ProjectCategory` union is closed at 4 keys (`branding | marketing | digital | ai`). Adding a fifth requires both the union update in `src/types/index.ts` and a new entry in `services.json`. This is intentional — service categories are a marketing decision, not a content decision.

---

## 7. SEO metadata

The bundle exposes two metadata builders in `src/lib/seo.ts`:

```ts
import { buildPageMetadata, buildProjectMetadata, SITE } from "@/lib/seo";

// Static page:
export const metadata = buildPageMetadata({
  title: "Work",
  description: "Selected projects across branding, marketing, digital, and AI.",
  path: "/projects",
});

// Dynamic per-slug:
export async function generateMetadata({ params }: PageParams): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: "Project not found — Apar" };
  return buildProjectMetadata(project);
}
```

Both produce:
- Title with site-name suffix
- Canonical URL
- Open Graph (type, site name, title, description, image)
- Twitter Card (summary_large_image)
- Robots directives (configurable per page)

`SITE_URL` is read from `process.env.NEXT_PUBLIC_SITE_URL` with a sensible default. Set this in `.env.local` for previews and `.env.production` for production builds.

---

## 8. Data flow — home page example

```
app/page.tsx                                                       (server)
  │
  ├── getFeaturedProjects(4)         → ProjectSummary[]
  │       │
  │       └── reads content/projects.json
  │
  ├── getServices()                  → Service[]
  │       │
  │       └── reads content/services.json
  │
  └── renders client section components with the fetched data
          │
          <Hero …>             headline + WebGL background
          <Services …>         four-card grid (editorial layout)
          <ProjectsPreview …>  featured rail
          <CTA …>              end-of-page call-to-action
```

No client-side fetching, no loading states. Every page is fully rendered server-side at build time; client components only run for motion and interactivity.

---

## 9. Linking & routing

| From | To | Implementation |
|---|---|---|
| Home `<Hero>` CTA | `/projects` | `cta={{ href: "/projects" }}` |
| Home `<ProjectsPreview>` "View all" | `/projects` | `allHref="/projects"` |
| Home `<CTA>` primary | `/contact` | (page not yet implemented) |
| `<ProjectCard>` (anywhere) | `/projects/[slug]` | Auto-built from `project.slug` |
| `<Navigation>` "Work" | `/projects` | Default link list |
| `<Navigation>` "About" | `/about` | Default link list |
| `<Footer>` columns | `/projects`, `/about`, `/#services`, social | Default columns |
| Project detail `<CTA>` | `/contact`, `/projects` | Detail-page CTA |

All `<Link>` usage is via `next/link` (inside the component library). The contact page is **not** implemented in this bundle — links to `/contact` will 404 until that route is added.

---

## 10. Verified typecheck + open follow-ups

The bundle was trial-copied into `src/` + `app/` and `npx tsc --noEmit` ran clean. No type errors against:
- React 19.2 / Next.js 16.2
- Framer Motion 12.38
- The animation library + component library already in place

**Open follow-ups before launch:**

1. **`/contact` page.** Several CTAs link to `/contact`. Either add a minimal contact route (form + email) or rewrite those links to `mailto:` until ready.
2. **`globals.css` dark-mode override.** The Next starter's `prefers-color-scheme: dark` branch inverts the body background. Components paint their own white surfaces, but unstyled gutters may flash dark. Either remove the branch or scope it.
3. **`next/image` migration.** `<ProjectCard>` and `<ProjectHeader>` (and the gallery on the detail page) use plain `<img>`. Once `next.config.ts` is configured with `images.remotePatterns` for your host (or images are moved under `/public`), swap to `next/image` for AVIF/WebP and lazy loading.
4. **Sitemap + robots.** Not part of this bundle. Add `app/sitemap.ts` + `app/robots.ts` once `NEXT_PUBLIC_SITE_URL` is finalized.
5. **OG image generation.** `lib/seo.ts` points OG to `/og/default.png` (which doesn't exist yet) or to the project cover. Consider adding dynamic OG generation via `opengraph-image.tsx` files per route.
6. **Real images.** Swap placeholder URLs for actual project covers and gallery shots. Add `width`/`height` matching the actual image dimensions to avoid layout shift.
7. **Sample data realism.** The 6 projects are placeholders. Edit `content/projects.json` with real work before showing to clients.

---

## 11. Sanity checklist after `cp` + `npm run dev`

- [ ] `localhost:3000` — home page loads, hero text reveals, WebGL background animates
- [ ] Scroll past the hero — Services + ProjectsPreview reveal on scroll
- [ ] Click any project card — navigates to `/projects/<slug>`, header animates in
- [ ] `/projects` — gallery loads, filter pills work, URL updates to `?category=…`
- [ ] `/about` — team grid + services overview render
- [ ] `prefers-reduced-motion: reduce` set in DevTools — all motion stops, no canvas paints
- [ ] Mobile viewport (375px) — nav collapses to slide-down menu, grids stack to single column
- [ ] Network throttling 4G — initial JS ≤ 200KB gzipped (target from DESIGN_SYSTEM.md §12)
- [ ] No console errors

---

## 12. Quick reference

```ts
// Pages
src/app/layout.tsx              Root layout (server)
src/app/page.tsx                Home (/)
src/app/projects/page.tsx       Gallery (/projects)
src/app/projects/[slug]/page.tsx Detail (/projects/[slug])
src/app/about/page.tsx          About (/about)

// Content
src/content/projects.json       6 sample projects
src/content/services.json       4 services

// Content accessors
import {
  getAllProjects, getPublishedProjects, getProjectBySlug,
  getFeaturedProjects, getProjectsByCategory, getRelatedProjects,
  getAllProjectSlugs, getAllCategories,
  getServices, getService,
} from "@/lib/content";

// SEO
import { buildPageMetadata, buildProjectMetadata, SITE } from "@/lib/seo";
```
