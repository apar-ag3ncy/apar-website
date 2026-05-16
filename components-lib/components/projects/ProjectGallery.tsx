/**
 * components/projects/ProjectGallery.tsx
 *
 * Project gallery with category filtering. Used at `/projects`.
 *
 * Filter behavior:
 *   - Active category mirrors to `?category=` query so the filter is shareable.
 *   - "All" shows every published project.
 *   - LayoutGroup smoothly reorders cards on filter change.
 *
 * Performance:
 *   - Filtering is client-side. Dataset is small (≤ ~50 projects per the
 *     architecture plan), so no need to refetch.
 */

"use client";

import { LayoutGroup, motion } from "framer-motion";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import { ProjectCard } from "@/components/projects/ProjectCard";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { fadeIn, staggerContainer } from "@/lib/animations";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import type { Project, ProjectCategory, ProjectSummary } from "@/types";

type FilterValue = ProjectCategory | "all";

export interface ProjectGalleryProps {
  projects: Project[] | ProjectSummary[];
  /** Categories to surface as filters. Defaults to the four service keys. */
  categories?: ProjectCategory[];
  /** Number of columns at desktop. Default 3. */
  columns?: 1 | 2 | 3;
  /** Initial filter value (for SSR consistency). Default `"all"`. */
  initialFilter?: FilterValue;
  /** Sync the active filter to the URL via `?category=`. Default true. */
  syncUrl?: boolean;
}

const DEFAULT_CATEGORIES: ProjectCategory[] = ["branding", "marketing", "digital", "ai"];

const columnsClass: Record<1 | 2 | 3, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 md:grid-cols-2",
  3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
};

/**
 * @example
 *   <ProjectGallery projects={allProjects} columns={3} />
 */
export function ProjectGallery({
  projects,
  categories = DEFAULT_CATEGORIES,
  columns = 3,
  initialFilter = "all",
  syncUrl = true,
}: ProjectGalleryProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Read initial filter from URL when sync is enabled.
  const urlCategory = syncUrl
    ? (searchParams?.get("category") as FilterValue | null)
    : null;
  const [active, setActive] = useState<FilterValue>(() => {
    if (urlCategory && (urlCategory === "all" || categories.includes(urlCategory as ProjectCategory))) {
      return urlCategory;
    }
    return initialFilter;
  });

  // Keep state in sync with back/forward navigation.
  useEffect(() => {
    if (!syncUrl) return;
    const next = searchParams?.get("category") as FilterValue | null;
    if (next && (next === "all" || categories.includes(next as ProjectCategory))) {
      setActive(next);
    } else if (!next) {
      setActive(initialFilter);
    }
    // categories is a stable array literal in practice; safe to omit.
  }, [searchParams, syncUrl, initialFilter, categories]);

  const onChange = useCallback(
    (next: FilterValue) => {
      setActive(next);
      if (!syncUrl) return;
      const params = new URLSearchParams(searchParams?.toString() ?? "");
      if (next === "all") params.delete("category");
      else params.set("category", next);
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams, syncUrl],
  );

  const filtered = useMemo(() => {
    const visible = projects.filter((p) => {
      // ProjectSummary lacks `status`; Project includes it. Treat absent as "published".
      const status = "status" in p ? p.status : "published";
      return status !== "draft" && status !== "archived";
    });
    if (active === "all") return visible;
    return visible.filter((p) => p.category === active);
  }, [projects, active]);

  const { ref, hasBeenInView } = useScrollAnimation<HTMLDivElement>({
    rootMargin: "0px 0px -10% 0px",
  });

  return (
    <section className="bg-white text-[#0A0A0B] py-16 md:py-24">
      <Container size="7xl">
        {/* Filter pills */}
        <div className="mb-12 md:mb-16">
          <LayoutGroup>
            <ul role="tablist" aria-label="Filter projects" className="flex flex-wrap gap-2">
              <FilterPill
                label="All"
                count={projects.length}
                active={active === "all"}
                onClick={() => onChange("all")}
                value="all"
              />
              {categories.map((cat) => {
                const count = projects.filter((p) => p.category === cat).length;
                return (
                  <FilterPill
                    key={cat}
                    label={cat}
                    count={count}
                    active={active === cat}
                    onClick={() => onChange(cat)}
                    value={cat}
                  />
                );
              })}
            </ul>
          </LayoutGroup>
        </div>

        {/* Grid */}
        <LayoutGroup>
          <motion.div
            ref={ref}
            variants={staggerContainer({ stagger: "loose" })}
            initial="hidden"
            animate={hasBeenInView ? "show" : "hidden"}
            className={["grid gap-8 md:gap-12", columnsClass[columns]].join(" ")}
          >
            {filtered.map((p, i) => (
              <motion.div
                key={p.slug}
                layout
                variants={fadeIn({ fromY: 40 })}
              >
                <ProjectCard project={p} index={i} />
              </motion.div>
            ))}
          </motion.div>
        </LayoutGroup>

        {filtered.length === 0 && (
          <p className="mt-12 text-center text-neutral-500">
            No projects yet in this category. <button onClick={() => onChange("all")} className="underline underline-offset-4 hover:text-[#FF6B35]">Show all.</button>
          </p>
        )}
      </Container>
    </section>
  );
}

/* =========================================================================
 * Filter pill (animated active indicator via layoutId)
 * =======================================================================*/

function FilterPill({
  label,
  count,
  active,
  onClick,
  value,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
  value: string;
}) {
  return (
    <li>
      <button
        type="button"
        role="tab"
        aria-selected={active}
        onClick={onClick}
        className={[
          "relative inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs uppercase tracking-[0.06em] font-medium",
          "border transition-colors duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          active
            ? "border-[#FF6B35] text-[#FF6B35]"
            : "border-neutral-300 text-neutral-500 hover:text-[#0A0A0B] hover:border-neutral-400",
        ].join(" ")}
      >
        {active && (
          <motion.span
            layoutId={`pill-bg-${value}`}
            aria-hidden
            className="absolute inset-0 rounded-full bg-[#FFF1EB]"
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
          />
        )}
        <span className="relative">{label}</span>
        <Badge size="sm" className="relative">
          {count}
        </Badge>
      </button>
    </li>
  );
}
