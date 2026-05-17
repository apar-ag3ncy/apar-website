/**
 * components/layout/Footer.tsx
 *
 * Light-theme footer using Apar's cream palette with orange accents.
 *
 * Layout (top → bottom):
 *   1. Chrome row           — Tiny "apar." mark (left), "Let's talk" pill (right).
 *   2. Eyebrow + headline   — "New business" eyebrow, oversized contact headline.
 *   3. Twin emails          — General + new-business as oversized magnetic links.
 *   4. Info grid            — Studio address (with map), R&D/labs, socials.
 *   5. Link columns         — Sitemap / Studio / Services + live local clocks.
 *   6. Oversized wordmark   — "apar" filling the viewport width, orange dot.
 *   7. Legal bar            — Copyright, Privacy / Terms, back-to-top.
 *
 * Visual layer:
 *   - <FlowingRibbons> renders animated orange SVG curves drifting across
 *     the section.
 *   - "+" markers anchor each corner of the headline block.
 */

"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { FlowingRibbons } from "@/components/animations/FlowingRibbons";
import { Magnetic } from "@/components/cursor/Magnetic";
import { useLocalTime } from "@/components/sections/CTA";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/utils";

export interface FooterColumn {
  heading: string;
  links: Array<{ label: string; href: string; external?: boolean }>;
}

export interface FooterProps {
  logo?: ReactNode;
  tagline?: string;
  email?: string;
  /** New-business contact, split from `email`. */
  newBusinessEmail?: string;
  columns?: FooterColumn[];
  legal?: string;
  /** Kept for backwards-compat; the footer is always light cream. */
  theme?: "dark" | "light";
  /** Locations shown in the meta row. */
  locations?: Array<{ city: string; timeZone: string }>;
  /** Studio street address; rendered with optional map link. */
  address?: { line1: string; line2: string; mapUrl?: string };
  /** External R&D / labs link. */
  labs?: { label: string; href: string };
}

const DEFAULT_COLUMNS: FooterColumn[] = [
  {
    heading: "Sitemap",
    links: [
      { label: "Index", href: "/" },
      { label: "Projects", href: "/projects" },
      { label: "Services", href: "/services" },
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    heading: "Studio",
    links: [
      { label: "Approach", href: "/about" },
      { label: "Capabilities", href: "/services" },
      { label: "Careers", href: "/about#careers" },
      { label: "Press kit", href: "/about" },
    ],
  },
  {
    heading: "Connect",
    links: [
      { label: "Instagram", href: "https://instagram.com", external: true },
      { label: "LinkedIn", href: "https://linkedin.com", external: true },
      { label: "Behance", href: "https://behance.net", external: true },
      { label: "Awwwards", href: "https://awwwards.com", external: true },
    ],
  },
];

const DEFAULT_LOCATIONS = [
  { city: "Mumbai", timeZone: "Asia/Kolkata" },
  { city: "Bengaluru", timeZone: "Asia/Kolkata" },
];

const DEFAULT_ADDRESS = {
  line1: "12 Linking Road, Bandra West",
  line2: "Mumbai 400 050 · India",
  mapUrl: "https://maps.google.com/?q=Linking+Road+Bandra+West+Mumbai",
};

const DEFAULT_LABS = { label: "labs.apar.studio", href: "https://labs.apar.studio" };

/* ────────────────────────────── primitives ────────────────────────────── */

/** Small "+" corner marker. */
function PlusMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "absolute h-4 w-4 text-[#1A0F08]/40 [font:600_16px/1_ui-monospace,SFMono-Regular,Menlo,monospace] select-none",
        className,
      )}
    >
      +
    </span>
  );
}

function FooterLink({
  href,
  external,
  children,
}: {
  href: string;
  external?: boolean;
  children: ReactNode;
}) {
  const className = cn(
    "group inline-flex items-center gap-2 py-1.5",
    "text-[15px] text-[#1A0F08]/75 hover:text-[#1A0F08]",
    "transition-colors duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
  );
  const inner = (
    <>
      <span
        aria-hidden
        className="inline-block h-px w-0 bg-[#FF6B35] transition-[width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-6"
      />
      <span className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-2">
        {children}
      </span>
    </>
  );
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {inner}
    </Link>
  );
}

function LocationTime({ city, timeZone }: { city: string; timeZone: string }) {
  const time = useLocalTime(timeZone);
  return (
    <span className="font-mono tabular-nums">
      {city} <span className="text-[#1A0F08]/55">{time || "--:--:--"}</span>
    </span>
  );
}

function MetaCell({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-[0.18em] text-[#1A0F08]/45">
        {label}
      </p>
      <p className="mt-1.5 text-sm text-[#1A0F08]/85 font-mono tabular-nums">
        {value}
      </p>
    </div>
  );
}

/** Oversized magnetic email link — used for both general & new-business. */
function EmailLine({
  email,
  label,
}: {
  email: string;
  label: string;
}) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-[0.18em] text-[#1A0F08]/45 mb-3">
        {label}
      </p>
      <Magnetic strength={20} radius={110}>
        <a
          href={`mailto:${email}`}
          className={cn(
            "group inline-flex items-baseline gap-3",
            "font-medium tracking-[-0.025em] leading-[0.95]",
            "text-[clamp(1.75rem,3.6vw,3.25rem)]",
            "text-[#1A0F08] hover:text-[#FF6B35]",
            "transition-colors duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
          )}
        >
          <span
            aria-hidden
            className="inline-block text-[0.5em] -translate-y-[0.25em] text-[#FF6B35] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-45"
          >
            ↗
          </span>
          <span className="relative">
            <span className="relative z-10">{email}</span>
            <span
              aria-hidden
              className="absolute left-0 right-0 bottom-[0.05em] h-[2px] origin-left scale-x-0 bg-[#FF6B35] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
            />
          </span>
        </a>
      </Magnetic>
    </div>
  );
}

/* ────────────────────────────────  footer  ─────────────────────────────── */

export function Footer({
  tagline = "Independent design & technology studio. We turn ideas into things you can actually use.",
  email = "hello@apar.studio",
  newBusinessEmail = "new@apar.studio",
  columns = DEFAULT_COLUMNS,
  legal,
  locations = DEFAULT_LOCATIONS,
  address = DEFAULT_ADDRESS,
  labs = DEFAULT_LABS,
}: FooterProps) {
  const year = new Date().getFullYear();
  const finalLegal = legal ?? `© ${year} Apar Studio · All rights reserved`;

  return (
    <footer className="relative isolate overflow-hidden bg-[#FAF7F2] text-[#1A0F08] pt-12 md:pt-16 pb-8">
      {/* Animated flowing ribbons, hairline orange curves across the bg */}
      <FlowingRibbons
        color="#FF6B35"
        strokeWidth={1.75}
        opacity={0.85}
        count={7}
        className="[mask-image:linear-gradient(to_bottom,transparent,black_8%,black_85%,transparent)]"
      />

      <Container size="7xl">
        {/* Chrome row — tiny wordmark + Let's talk pill */}
        <div className="relative flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium tracking-[-0.01em] text-[#1A0F08]"
          >
            <span>apar</span>
            <span className="text-[#FF6B35]">.</span>
          </Link>
          <Magnetic strength={14} radius={70}>
            <a
              href={`mailto:${newBusinessEmail}`}
              className={cn(
                "group inline-flex items-center gap-2 rounded-full",
                "bg-[#1A0F08] text-[#FAF7F2] px-5 py-2.5",
                "text-xs uppercase tracking-[0.18em] font-medium",
                "transition-colors duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                "hover:bg-[#FF6B35]",
              )}
            >
              <span className="relative inline-flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full rounded-full bg-[#FF6B35] opacity-75 motion-safe:animate-ping" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#FF6B35]" />
              </span>
              Let&rsquo;s talk
            </a>
          </Magnetic>
        </div>

        {/* Eyebrow + oversized headline block, framed by + markers */}
        <div className="relative mt-20 md:mt-28">
          <PlusMark className="-top-3 -left-3" />
          <PlusMark className="-top-3 -right-3" />
          <PlusMark className="-bottom-3 -left-3" />
          <PlusMark className="-bottom-3 -right-3" />

          <div className="px-3 md:px-6 py-8 md:py-12">
            <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.22em] text-[#1A0F08]/55">
              <span className="inline-block h-px w-8 bg-[#FF6B35]" />
              <span>Got a project? Tell us about it</span>
            </div>

            <h2 className="mt-6 md:mt-10 font-semibold tracking-[-0.035em] leading-[0.92] text-[clamp(3rem,9.5vw,8.5rem)] text-[#1A0F08]">
              Let&rsquo;s make
              <br />
              <span className="inline-flex items-center gap-[0.18em]">
                something
                <span aria-hidden className="text-[#FF6B35] text-[0.85em] leading-none">★</span>
              </span>
              <br />
              <span className="italic text-[#1A0F08]/85">that matters.</span>
            </h2>

            <p className="mt-8 md:mt-10 max-w-[44ch] text-base md:text-lg leading-relaxed text-[#1A0F08]/70">
              {tagline}
            </p>
          </div>
        </div>

        {/* Twin email row */}
        <div className="mt-16 md:mt-20 grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-8">
          <EmailLine email={email} label="General · Hello" />
          <EmailLine email={newBusinessEmail} label="New business · Briefs" />
        </div>

        {/* Studio info grid */}
        <div className="mt-20 md:mt-24 grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8 border-t border-[#1A0F08]/12 pt-10">
          <div className="md:col-span-4">
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#1A0F08]/45 mb-3">
              Studio
            </p>
            <p className="text-base text-[#1A0F08]/85">
              {address.line1}
              <br />
              {address.line2}
            </p>
            {address.mapUrl && (
              <a
                href={address.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-2 text-sm text-[#1A0F08]/75 hover:text-[#FF6B35] transition-colors duration-300"
              >
                Open in maps
                <span aria-hidden>↗</span>
              </a>
            )}
          </div>

          <div className="md:col-span-4">
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#1A0F08]/45 mb-3">
              R&amp;D
            </p>
            <a
              href={labs.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-baseline gap-2 text-xl md:text-2xl font-medium tracking-[-0.01em] text-[#1A0F08] hover:text-[#FF6B35] transition-colors duration-300"
            >
              <span>{labs.label}</span>
              <span aria-hidden className="text-[#FF6B35] transition-transform duration-500 group-hover:rotate-45">
                ↗
              </span>
            </a>
            <p className="mt-2 text-sm text-[#1A0F08]/60 max-w-[28ch]">
              Experiments, generative tooling, internal play.
            </p>
          </div>

          <div className="md:col-span-4">
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#1A0F08]/45 mb-3">
              Studios
            </p>
            <ul className="flex flex-col gap-2 text-[15px] text-[#1A0F08]/85">
              {locations.map((loc) => (
                <li key={loc.city}>
                  <LocationTime city={loc.city} timeZone={loc.timeZone} />
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Link columns */}
        <div className="mt-16 md:mt-20 grid grid-cols-2 md:grid-cols-12 gap-10 md:gap-8 border-t border-[#1A0F08]/12 pt-10">
          {columns.map((col) => (
            <div key={col.heading} className="md:col-span-3">
              <h4 className="text-[10px] uppercase tracking-[0.18em] text-[#1A0F08]/45 mb-5">
                {col.heading}
              </h4>
              <ul className="flex flex-col">
                {col.links.map((link) => (
                  <li key={`${col.heading}-${link.label}`}>
                    <FooterLink href={link.href} external={link.external}>
                      {link.label}
                    </FooterLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Meta column */}
          <div className="md:col-span-3 grid grid-cols-2 gap-6">
            <MetaCell
              label="Status"
              value={
                <span className="inline-flex items-center gap-2">
                  <span className="relative inline-flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-[#FF6B35] opacity-75 motion-safe:animate-ping" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#FF6B35]" />
                  </span>
                  Open
                </span>
              }
            />
            <MetaCell label="Founded" value="2021" />
            <MetaCell label="Shipped" value="120+" />
            <MetaCell label="Time" value="GMT+5:30" />
          </div>
        </div>
      </Container>

      {/* Oversized wordmark — fills viewport width */}
      <div
        aria-hidden
        className="relative mt-20 md:mt-28 select-none overflow-hidden"
      >
        <div className="pointer-events-none px-[3vw] leading-[0.82] tracking-[-0.06em] font-semibold text-[clamp(8rem,28vw,28rem)] text-[#1A0F08] whitespace-nowrap">
          apar<span className="text-[#FF6B35]">.</span>
        </div>
      </div>

      {/* Legal bar */}
      <Container size="7xl">
        <div className="mt-10 pt-6 border-t border-[#1A0F08]/15 flex flex-col-reverse md:flex-row items-start md:items-center justify-between gap-4 text-xs text-[#1A0F08]/55">
          <p>{finalLegal}</p>
          <div className="flex flex-wrap items-center gap-6">
            <Link href="/privacy" className="hover:text-[#1A0F08] transition-colors duration-300">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-[#1A0F08] transition-colors duration-300">
              Terms
            </Link>
            <button
              type="button"
              onClick={() => {
                if (typeof window !== "undefined") {
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }
              }}
              className="group inline-flex items-center gap-2 hover:text-[#1A0F08] transition-colors duration-300"
            >
              <span>Back to top</span>
              <span aria-hidden className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1">
                ↑
              </span>
            </button>
          </div>
        </div>
      </Container>
    </footer>
  );
}
