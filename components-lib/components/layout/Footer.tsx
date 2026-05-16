/**
 * components/layout/Footer.tsx
 *
 * Site footer.
 *
 *   - Brand block (left): logo + tagline + contact CTA.
 *   - Navigation columns (right): grouped links.
 *   - Bottom bar: copyright + small print.
 *
 * The footer is intentionally white-on-black per the design system's
 * "white background" rule inverted for prominence. Switch via the `theme` prop.
 */

import Link from "next/link";
import type { ReactNode } from "react";

import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

export interface FooterColumn {
  heading: string;
  links: Array<{ label: string; href: string; external?: boolean }>;
}

export interface FooterProps {
  /** Logo content. Pass `<LogoA />` or text. */
  logo?: ReactNode;
  /** Short tagline shown beneath the logo. */
  tagline?: string;
  /** Contact email rendered as a primary CTA. */
  email?: string;
  /** Right-side navigation columns. */
  columns?: FooterColumn[];
  /** Small-print legal copy at the bottom. */
  legal?: string;
  /** Visual theme. */
  theme?: "dark" | "light";
}

const DEFAULT_COLUMNS: FooterColumn[] = [
  {
    heading: "Studio",
    links: [
      { label: "Work", href: "/projects" },
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    heading: "Services",
    links: [
      { label: "Branding", href: "/#services" },
      { label: "Marketing", href: "/#services" },
      { label: "Digital", href: "/#services" },
      { label: "AI", href: "/#services" },
    ],
  },
  {
    heading: "Connect",
    links: [
      { label: "Instagram", href: "https://instagram.com", external: true },
      { label: "LinkedIn", href: "https://linkedin.com", external: true },
      { label: "Behance", href: "https://behance.net", external: true },
    ],
  },
];

const themeClasses = {
  dark: {
    section: "bg-[#0A0A0B] text-white",
    muted: "text-neutral-400",
    border: "border-neutral-800",
    cta: "secondary" as const,
  },
  light: {
    section: "bg-white text-[#0A0A0B] border-t border-neutral-200",
    muted: "text-neutral-500",
    border: "border-neutral-200",
    cta: "primary" as const,
  },
};

/**
 * @example
 *   <Footer
 *     logo={<span className="text-2xl font-semibold">apar.</span>}
 *     tagline="Bold Ideas, Brought to Life."
 *     email="hello@apar.studio"
 *   />
 */
export function Footer({
  logo,
  tagline = "Bold Ideas, Brought to Life.",
  email = "hello@apar.studio",
  columns = DEFAULT_COLUMNS,
  legal,
  theme = "dark",
}: FooterProps) {
  const t = themeClasses[theme];
  const year = new Date().getFullYear();
  const finalLegal = legal ?? `© ${year} Apar. All rights reserved.`;

  return (
    <footer className={["pt-24 pb-8", t.section].join(" ")}>
      <Container size="7xl">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-8">
          {/* Brand block */}
          <div className="md:col-span-5">
            <div className="text-3xl font-semibold tracking-tight">
              {logo ?? "apar."}
            </div>
            <p className={["mt-6 text-2xl md:text-3xl leading-tight max-w-md", theme === "dark" ? "text-white" : ""].join(" ")}>
              {tagline}
            </p>
            <div className="mt-10">
              <Button variant={t.cta} size="lg" href={`mailto:${email}`}>
                {email}
              </Button>
            </div>
          </div>

          {/* Columns */}
          <div className="md:col-span-7 grid grid-cols-2 md:grid-cols-3 gap-8">
            {columns.map((col) => (
              <div key={col.heading}>
                <h4 className={["text-xs uppercase tracking-[0.1em] font-medium mb-4", t.muted].join(" ")}>
                  {col.heading}
                </h4>
                <ul className="flex flex-col gap-2">
                  {col.links.map((link) => (
                    <li key={`${col.heading}-${link.label}`}>
                      {link.external ? (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-base hover:text-[#FF6B35] transition-colors duration-300"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link
                          href={link.href}
                          className="text-base hover:text-[#FF6B35] transition-colors duration-300"
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className={["mt-20 pt-6 border-t flex flex-col-reverse md:flex-row items-start md:items-center justify-between gap-4", t.border, t.muted].join(" ")}>
          <p className="text-xs">{finalLegal}</p>
          <p className="text-xs">
            Crafted with care · Built on Next.js
          </p>
        </div>
      </Container>
    </footer>
  );
}
