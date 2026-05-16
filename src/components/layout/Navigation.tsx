/**
 * components/layout/Navigation.tsx
 *
 * Sticky top navigation with scroll-aware background.
 *
 * Behavior:
 *   - Transparent on top of hero (no fill, no border).
 *   - After 60px of scroll: white background + hairline bottom border.
 *   - Mobile menu (≤md): slide-down panel with staggered link reveal.
 *   - All link hovers shift to brand orange with an underline draw.
 *
 * Composition:
 *   - Logo slot (left). Brings nothing of its own — pass `<LogoA />` or text.
 *   - Links (center on desktop, slide-out on mobile).
 *   - Contact CTA (right). Hidden on smallest screens.
 */

"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { ALetterAnimation } from "@/components/ALetterAnimation";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { easingTuple, toSeconds, withReducedMotion } from "@/lib/animations";

export interface NavLink {
  label: string;
  href: string;
}

export interface NavigationProps {
  /** Logo content (text, image, or component). */
  logo?: ReactNode;
  /** Primary nav links. */
  links?: NavLink[];
  /** Right-side call-to-action button. */
  cta?: { label: string; href: string };
  /** When true, never adds a background (e.g. for inverted dark pages). */
  alwaysTransparent?: boolean;
  /** Threshold in px after which the background fills in. Default 60. */
  scrollThreshold?: number;
}

const DEFAULT_LINKS: NavLink[] = [
  { label: "Portfolio", href: "/portfolio" },
  { label: "Projects", href: "/projects" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

/**
 * @example
 *   <Navigation
 *     logo={<span className="font-semibold">apar.</span>}
 *     links={[{ label: "Work", href: "/projects" }]}
 *     cta={{ label: "Start a project", href: "/contact" }}
 *   />
 */
export function Navigation({
  logo,
  links = DEFAULT_LINKS,
  cta = { label: "Let's talk", href: "/contact" },
  alwaysTransparent = false,
  scrollThreshold = 60,
}: NavigationProps) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Close mobile menu on route change.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Lock body scroll while mobile menu is open.
  useEffect(() => {
    if (open) {
      const previous = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = previous;
      };
    }
  }, [open]);

  // Scroll listener — toggle solid background after threshold.
  useEffect(() => {
    if (alwaysTransparent) return;
    const onScroll = () => setScrolled(window.scrollY > scrollThreshold);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [alwaysTransparent, scrollThreshold]);

  const baseClasses =
    "fixed inset-x-0 top-0 z-50 transition-colors duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]";
  const filledClasses =
    scrolled || open
      ? "bg-white/95 backdrop-blur-md border-b border-neutral-200"
      : "bg-transparent border-b border-transparent";

  return (
    <header className={[baseClasses, filledClasses].join(" ")}>
      <Container size="7xl" flush={false}>
        <nav
          className="flex items-center justify-between h-16 md:h-20"
          aria-label="Primary"
        >
          {/* Logo — ALetterAnimation + wordmark by default; consumers can override. */}
          <Link href="/" className="flex items-center gap-2" aria-label="Home">
            {logo ?? (
              <>
                <ALetterAnimation size={28} />
                <span className="font-semibold tracking-tight text-lg">par.</span>
              </>
            )}
          </Link>

          {/* Desktop links */}
          <ul className="hidden md:flex items-center gap-8">
            {links.map((link) => (
              <li key={link.href}>
                <NavLinkItem link={link} active={isActive(pathname, link.href)} />
              </li>
            ))}
          </ul>

          {/* CTA + mobile toggle */}
          <div className="flex items-center gap-2">
            <div className="hidden md:block">
              <Button variant="ghost" size="sm" href={cta.href}>
                {cta.label}
              </Button>
            </div>
            <button
              type="button"
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full text-[#0A0A0B] hover:text-[#FF6B35]"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              <BurgerIcon open={open} />
            </button>
          </div>
        </nav>
      </Container>

      {/* Mobile slide-down panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="mobile-panel"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={withReducedMotion({ duration: toSeconds("md"), ease: easingTuple("out") })}
            className="md:hidden absolute inset-x-0 top-full bg-white border-b border-neutral-200"
          >
            <Container size="7xl">
              <ul className="flex flex-col py-6 gap-2">
                {links.map((link, i) => (
                  <motion.li
                    key={link.href}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={withReducedMotion({
                      duration: toSeconds("sm"),
                      ease: easingTuple("out"),
                      delay: 0.04 * i,
                    })}
                  >
                    <Link
                      href={link.href}
                      className="block py-3 text-2xl font-medium text-[#0A0A0B] hover:text-[#FF6B35]"
                    >
                      {link.label}
                    </Link>
                  </motion.li>
                ))}
                <li className="mt-4">
                  <Button variant="primary" href={cta.href} fullWidth>
                    {cta.label}
                  </Button>
                </li>
              </ul>
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

/* =========================================================================
 * Helpers
 * =======================================================================*/

function isActive(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  if (href === "/") return pathname === "/";
  // Treat /projects/[slug] as a child of /projects.
  return pathname === href || pathname.startsWith(href + "/");
}

function NavLinkItem({ link, active }: { link: NavLink; active: boolean }) {
  return (
    <Link
      href={link.href}
      className="group relative inline-flex items-center text-sm font-medium text-[#0A0A0B] hover:text-[#FF6B35] transition-colors duration-300"
      aria-current={active ? "page" : undefined}
    >
      {link.label}
      <span
        aria-hidden
        className={[
          "absolute left-0 -bottom-1 h-px w-full bg-[#FF6B35]",
          "origin-left transform transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
        ].join(" ")}
      />
    </Link>
  );
}

function BurgerIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 22 22"
      fill="none"
      aria-hidden
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      <line x1="3" y1="7" x2="19" y2="7" style={{ transition: "transform 240ms", transformOrigin: "center", transform: open ? "translateY(4px) rotate(45deg)" : undefined }} />
      <line x1="3" y1="15" x2="19" y2="15" style={{ transition: "transform 240ms", transformOrigin: "center", transform: open ? "translateY(-4px) rotate(-45deg)" : undefined }} />
    </svg>
  );
}
