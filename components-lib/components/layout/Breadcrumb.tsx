/**
 * components/layout/Breadcrumb.tsx
 *
 * Breadcrumb trail for nested pages (project detail, etc).
 *
 * Renders a list of links separated by a slash. The current page (last item)
 * is rendered as text, not a link, with aria-current="page" for assistive tech.
 *
 * Visual spec:
 *   - Small uppercase eyebrow style.
 *   - Hover on intermediate links shifts to orange.
 *   - Separator is a thin "/" with reduced opacity.
 */

import Link from "next/link";

export interface BreadcrumbItem {
  label: string;
  /** Omit `href` for the final/current page. */
  href?: string;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  /** Class applied to the wrapping <nav>. */
  className?: string;
  /** Separator character / element. Default `"/"`. */
  separator?: React.ReactNode;
}

/**
 * @example
 *   <Breadcrumb items={[
 *     { label: "Work", href: "/projects" },
 *     { label: "Oryzo AI" },
 *   ]} />
 */
export function Breadcrumb({
  items,
  className,
  separator = "/",
}: BreadcrumbProps) {
  if (items.length === 0) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className={[
        "text-xs uppercase tracking-[0.1em] text-neutral-500",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <ol className="flex flex-wrap items-center gap-2">
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <li key={`${item.label}-${i}`} className="flex items-center gap-2">
              {isLast || !item.href ? (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className="text-[#0A0A0B]"
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  href={item.href}
                  className="hover:text-[#FF6B35] transition-colors duration-300"
                >
                  {item.label}
                </Link>
              )}
              {!isLast && (
                <span aria-hidden className="opacity-50 select-none">
                  {separator}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
