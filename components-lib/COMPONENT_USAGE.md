# COMPONENT_USAGE.md

> 15 production-ready components covering UI primitives, layout chrome, sections, and project composites for the Apar Next.js 16 website. All components are fully typed, Tailwind-only, and built against the animation library in `src/lib/animations.ts` + `src/components/animations/`.

---

## 1. What's in the bundle

```
components-lib/
├── COMPONENT_USAGE.md                  ← this file
├── types/
│   └── index.ts                         minimal Project/Service stubs
└── components/
    ├── ui/
    │   ├── Button.tsx                   primary | secondary | ghost | link + sizes + loading
    │   ├── Card.tsx                     base card with hover, slots: .Media .Body .Footer
    │   ├── Badge.tsx                    outline | filled | solid, two sizes
    │   └── Container.tsx                responsive max-width wrapper
    ├── layout/
    │   ├── Navigation.tsx               sticky, scroll-aware, mobile slide-down panel
    │   ├── Footer.tsx                   brand block + columns, dark/light theme
    │   ├── Layout.tsx                   client root wrapper (Lenis + Nav + Footer)
    │   └── Breadcrumb.tsx               trail for nested pages
    ├── sections/
    │   ├── Hero.tsx                     FlowingLines bg + masked title + scroll cue
    │   ├── Services.tsx                 4-card grid with editorial/standard layouts
    │   ├── ProjectsPreview.tsx          featured rail (1–3 columns)
    │   └── CTA.tsx                      end-of-page call-to-action
    └── projects/
        ├── ProjectCard.tsx              hover-animated card, 3 variants
        ├── ProjectGallery.tsx           filtered grid with URL sync
        └── ProjectHeader.tsx            project detail hero
```

**Prerequisite.** The animation library must be in place first (`src/lib/animations.ts`, `src/lib/three-helpers.ts`, `src/hooks/useScrollAnimation.ts`, `src/hooks/useWindowSize.ts`, `src/components/animations/*`). This bundle was already done in the previous step.

---

## 2. Integration — copy the bundle into `src/`

```bash
# From apar-website/:
mkdir -p src/types src/components/{ui,layout,sections,projects}
cp components-lib/types/index.ts                src/types/
cp components-lib/components/ui/*.tsx           src/components/ui/
cp components-lib/components/layout/*.tsx       src/components/layout/
cp components-lib/components/sections/*.tsx     src/components/sections/
cp components-lib/components/projects/*.tsx     src/components/projects/
```

All files use the `@/...` path alias (configured in `tsconfig.json` as `@/* → ./src/*`). No edits needed after copy.

**No new dependencies.** Uses only `framer-motion`, `lenis`, and `three` already in `package.json`.

---

## 3. Component reference

### 3.1 `ui/`

#### `<Button>`

```tsx
import { Button } from "@/components/ui/Button";

<Button variant="primary" size="lg" onClick={onClick}>Start a project</Button>
<Button variant="ghost" href="/projects">View work</Button>
<Button variant="link" href="https://example.com" external>Read article</Button>
<Button loading>Submitting…</Button>
<Button variant="primary" leadingIcon={<Arrow />} trailingIcon={<Arrow />}>Submit</Button>
```

| Prop | Type | Default | Notes |
|---|---|---|---|
| `variant` | `"primary" \| "secondary" \| "ghost" \| "link"` | `"primary"` | |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Ignored for `variant="link"` |
| `loading` | `boolean` | `false` | Disables + shows pulse dot |
| `fullWidth` | `boolean` | `false` | |
| `leadingIcon` / `trailingIcon` | `ReactNode` | — | |
| `href` | `string` | — | When provided, renders `<a>` via `next/link` |
| `external` | `boolean` | `false` | Anchor variant — adds `target="_blank" rel`-safe |

Hover: subtle scale (1 → 1.02). Disabled when `loading` or `disabled`. Respects `prefers-reduced-motion`.

#### `<Card>`

```tsx
import { Card } from "@/components/ui/Card";

<Card>
  <Card.Media aspect="aspect-[4/5]">
    <img src="…" alt="…" className="w-full h-full object-cover" />
  </Card.Media>
  <Card.Body>
    <h3>Title</h3>
    <p>Body</p>
  </Card.Body>
  <Card.Footer>
    <span>Meta</span>
  </Card.Footer>
</Card>

<Card as="a" href="/projects/oryzo" interactive>…</Card>
```

| Prop | Type | Default |
|---|---|---|
| `variant` | `"default" \| "elevated" \| "flat"` | `"default"` |
| `noHover` | `boolean` | `false` |
| `interactive` | `boolean` | `false` |
| `as` | `ElementType` | `"div"` |
| `onClick` | `() => void` | — |

#### `<Badge>`

```tsx
import { Badge } from "@/components/ui/Badge";

<Badge>web</Badge>
<Badge variant="filled">Featured</Badge>
<Badge variant="solid" size="md">New</Badge>
```

#### `<Container>`

```tsx
import { Container } from "@/components/ui/Container";

<Container>
  <section>…</section>
</Container>

<Container size="md">                  {/* narrower content well */}
<Container size="full">                {/* gutters but no max-width */}
<Container flush>                      {/* no gutters */}
```

Sizes: `"sm" | "md" | "lg" | "xl" | "2xl" | "7xl"` (default, ~1440px) | `"full"`.

Responsive gutters: 20px (mobile) → 32px (sm) → 48px (md) → 64px (lg) → 96px (xl).

---

### 3.2 `layout/`

#### `<Navigation>`

```tsx
import { Navigation } from "@/components/layout/Navigation";

<Navigation
  logo={<LogoA />}
  links={[
    { label: "Work", href: "/projects" },
    { label: "About", href: "/about" },
  ]}
  cta={{ label: "Let's talk", href: "/contact" }}
/>
```

| Behavior | Detail |
|---|---|
| Sticky | `position: fixed; inset-x-0 top-0` |
| Background | Transparent over hero; fills white + adds 1px border after scroll passes `scrollThreshold` (default 60px) |
| Mobile menu | Slide-down panel below md, staggered link reveal, body scroll-locked when open |
| Active link | Underline holds when route matches |
| Reduced motion | Respected throughout |

#### `<Footer>`

```tsx
import { Footer } from "@/components/layout/Footer";

<Footer
  tagline="Bold Ideas, Brought to Life."
  email="hello@apar.studio"
  theme="dark"
/>
```

Themes: `"dark"` (default, white text on near-black bg) or `"light"`. Pass custom `columns` for non-default link groups.

#### `<Layout>`

The **client-side** root wrapper. Sets up Lenis smooth scroll, mounts Navigation + Footer, and provides a `<main>` shell with appropriate top padding.

```tsx
// src/app/layout.tsx — Server Component
import "./globals.css";
import { Layout } from "@/components/layout/Layout";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Layout>{children}</Layout>
      </body>
    </html>
  );
}
```

- Pass `nav={null}` or `footer={null}` to omit either.
- Pass `disableSmoothScroll` to bypass Lenis (e.g., for a printable route).

#### `<Breadcrumb>`

```tsx
import { Breadcrumb } from "@/components/layout/Breadcrumb";

<Breadcrumb items={[
  { label: "Work", href: "/projects" },
  { label: "Oryzo AI" }, // no href = current page
]} />
```

Visual: uppercase eyebrow style. Hover on intermediate links shifts to orange. Current page is `aria-current="page"`.

---

### 3.3 `sections/`

#### `<Hero>`

The landing entrance — `<FlowingLines>` WebGL background, masked-line title anchored bottom-left, body copy, primary CTA, scroll cue.

```tsx
import { Hero } from "@/components/sections/Hero";

<Hero
  eyebrow="An Apar studio"
  headline={"Bold Ideas,\nBrought to Life."}
  accentWords={["Ideas"]}
  body="A creative studio designing brands, products, and experiences with intention."
  cta={{ label: "View our work", href: "/projects" }}
/>
```

Pass `visual={false}` to omit the WebGL layer (useful for low-end devices or marketing-light pages).

Defaults are filled in so the component is usable with no props during early scaffolding.

#### `<Services>`

```tsx
import { Services, DEFAULT_SERVICES } from "@/components/sections/Services";

<Services
  services={DEFAULT_SERVICES}     // or your own list from content/services.json
  eyebrow="What we do"
  heading={"Four services,\none discipline."}
  layout="editorial"               // or "cards" (default)
/>
```

- `editorial` layout alternates column-span and offset for asymmetric balance (per `DESIGN_SYSTEM.md` §8.2). Use on the home page.
- `DEFAULT_SERVICES` is exported as a placeholder until `content/services.json` is wired up.

#### `<ProjectsPreview>`

```tsx
import { ProjectsPreview } from "@/components/sections/ProjectsPreview";

<ProjectsPreview
  projects={featured}              // ProjectSummary[]
  eyebrow="Recent work"
  heading={"Selected\nprojects."}
  columns={3}                       // 1 | 2 | 3
  allHref="/projects"
/>
```

First card is auto-rendered as `variant="featured"` when `columns > 1`.

#### `<CTA>`

```tsx
import { CTA } from "@/components/sections/CTA";

<CTA
  eyebrow="Have a brief?"
  heading={"Let's build\nsomething that matters."}
  accentWords={["matters"]}
  body="Two-week sprints, dedicated team, no agency theater."
  primary={{ label: "Start a project", href: "/contact" }}
  secondary={{ label: "View our work", href: "/projects" }}
  theme="light"                     // or "dark"
/>
```

---

### 3.4 `projects/`

#### `<ProjectCard>`

```tsx
import { ProjectCard } from "@/components/projects/ProjectCard";

<ProjectCard project={p} variant="default" index={0} />
<ProjectCard project={p} variant="featured" />
<ProjectCard project={p} variant="compact" />
```

Hover animations (ANIMATION_PATTERNS.md #5):
- Cover scales 1 → 1.06 (700ms, expo.out)
- Tags slide up + fade in (400ms, expo.out, 0.04s stagger)
- Title underline draws left-to-right after a 100ms delay

#### `<ProjectGallery>`

```tsx
import { ProjectGallery } from "@/components/projects/ProjectGallery";

<ProjectGallery
  projects={allProjects}            // Project[] or ProjectSummary[]
  categories={["branding", "marketing", "digital", "ai"]}
  columns={3}
  syncUrl                            // mirror active filter to ?category=
/>
```

- Active filter is mirrored to `?category=` for shareable links (set `syncUrl={false}` to disable).
- `LayoutGroup` smoothly reflows cards on filter change — no fade-swap.
- Draft and archived projects are filtered out automatically (via `status` if present).

#### `<ProjectHeader>`

```tsx
import { ProjectHeader } from "@/components/projects/ProjectHeader";

<ProjectHeader project={project} />
```

Title with masked-line reveal, meta grid (year, client, category, disciplines), full-width cover with clip-path entrance. Pass `showCover={false}` for text-only headers or `showBreadcrumb={false}` to drop the trail.

---

## 4. Server vs. Client decisions

| Component | Type | Reason |
|---|---|---|
| `Container`, `Badge`, `Breadcrumb` | server | No state, no Framer Motion, no browser APIs |
| `Button`, `Card`, `Navigation`, `Footer`, `Layout` | client | Framer Motion + state/effects |
| All `sections/*` | client | Compose client motion components + `useScrollAnimation` |
| All `projects/*` | client | Hover state, filtering, motion |

Server components have **zero JS cost**. When importing a server component (`Badge`, `Container`, `Breadcrumb`) from a client component, Next.js correctly compiles them — but importing a client component from a server component requires the boundary to be respected (which the bundle does).

---

## 5. Accessibility

- All interactive elements have visible focus rings (orange halo via `focus-visible:ring-[#FF6B35]`).
- `<Navigation>` exposes proper `aria-label`, `aria-current`, and `aria-expanded`.
- `<Breadcrumb>` uses ordered list semantics with `aria-current="page"` on the final item.
- `<ProjectGallery>` filters are typed as `role="tablist"` with `aria-selected` on the active pill.
- All animations respect `prefers-reduced-motion` (inherited from the animation library).
- `<Button loading>` sets `aria-busy="true"`.

---

## 6. Performance notes

- **Server-first defaults.** `Container`, `Badge`, `Breadcrumb`, and footer columns ship zero JS.
- **Single rAF loop in `<Layout>`.** Lenis drives the only smooth-scroll loop; ScrollTrigger-style work happens through `useScrollAnimation` (IntersectionObserver, near-zero cost per element).
- **No layout-thrash properties.** Every animation uses `transform` and `opacity` only.
- **`will-change`** is applied per-animating-element by the animation library, not globally.
- **Filtering** in `<ProjectGallery>` is client-side because the dataset is small (≤ ~50). `LayoutGroup` animates reorder rather than remount.
- **WebGL** in `<Hero>` lives behind `next/dynamic({ ssr: false })` — never in the initial bundle.

---

## 7. Open follow-ups

1. **`globals.css` dark-mode override.** The Next.js starter's `prefers-color-scheme: dark` rule inverts the body bg to near-black, which fights the white-on-orange design. Either remove the dark branch or add `[data-theme="apar"]` scoping. Components themselves render white-bg surfaces, but unstyled body areas (gutters, scrollbar, between sections) may briefly show through.
2. **Logo asset.** `<Navigation>` and `<Footer>` accept a `logo` slot. Until the multilingual A-letter GIF is created, pass plain text (`<span>apar.</span>`) or a basic SVG.
3. **Content data files.** `<Services>` ships `DEFAULT_SERVICES` placeholder; `<ProjectsPreview>` / `<ProjectGallery>` require real data from `content/projects.json` (not yet created).
4. **Tailwind v4 theme tokens.** Brand colors are inlined as arbitrary values (`bg-[#FF6B35]`). Once `globals.css` is updated with `@theme` brand tokens (`--color-brand-orange: #FF6B35;`), components can be migrated to semantic classes (`bg-brand`). Not blocking.
5. **Image strategy.** Components currently use `<img>` for project covers because no upload pipeline exists yet. When `next/image` is wired up (with `images.remotePatterns` configured per Next 16), swap `<img>` for `<Image>` in `ProjectCard`, `ProjectHeader`.

---

## 8. Quick reference

```ts
// UI primitives
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Container } from "@/components/ui/Container";

// Layout chrome
import { Layout } from "@/components/layout/Layout";
import { Navigation } from "@/components/layout/Navigation";
import { Footer } from "@/components/layout/Footer";
import { Breadcrumb } from "@/components/layout/Breadcrumb";

// Sections
import { Hero } from "@/components/sections/Hero";
import { Services, DEFAULT_SERVICES } from "@/components/sections/Services";
import { ProjectsPreview } from "@/components/sections/ProjectsPreview";
import { CTA } from "@/components/sections/CTA";

// Projects
import { ProjectCard } from "@/components/projects/ProjectCard";
import { ProjectGallery } from "@/components/projects/ProjectGallery";
import { ProjectHeader } from "@/components/projects/ProjectHeader";

// Types
import type { Project, ProjectSummary, ProjectCategory, Service, ServiceKey } from "@/types";
```
