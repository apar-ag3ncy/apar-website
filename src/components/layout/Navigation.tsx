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
import { useEffect, useRef, useState } from "react";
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
  const [pinnedSet, setPinnedSet] = useState<Set<string>>(() => new Set());
  const [settled, setSettled] = useState(false); // starts offset, settles to top
  const [navHidden, setNavHidden] = useState(false); // hides on scroll down
  const lastScrollY = useRef(0);
  const pathname = usePathname();

  // Any section pinned ⇒ get out of the way. We track a Set rather than a
  // boolean because two pins can transition in the same scroll tick
  // (section-A's onLeave + section-B's onEnter), and a Set safely handles
  // the overlap without the nav flickering visible.
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{ id?: string; pinned: boolean }>).detail;
      const id = detail?.id ?? "_anonymous";
      setPinnedSet((prev) => {
        const next = new Set(prev);
        if (detail?.pinned) next.add(id);
        else next.delete(id);
        return next;
      });
    };
    window.addEventListener("apar:section-pin", handler);
    return () => window.removeEventListener("apar:section-pin", handler);
  }, []);

  const hiddenByPin = pinnedSet.size > 0;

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

  // Scroll listener:
  // 1. First scroll → settle nav from offset to top (settled = true)
  // 2. Scrolling down past 300px → hide nav
  // 3. Scrolling up → show nav
  useEffect(() => {
    if (alwaysTransparent) return;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > scrollThreshold);

      // Settle: once any scroll happens, snap nav to top
      if (y > 10 && !settled) setSettled(true);

      // Hide/show on scroll direction (only after settled and past hero)
      if (settled && y > 300) {
        const delta = y - lastScrollY.current;
        if (delta > 8) setNavHidden(true);   // scrolling down
        else if (delta < -8) setNavHidden(false); // scrolling up
      } else {
        setNavHidden(false);
      }

      lastScrollY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [alwaysTransparent, scrollThreshold, settled]);

  const baseClasses =
    "fixed inset-x-0 z-50 transition-[transform,background-color,border-color,top] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform";
  const filledClasses =
    scrolled || open
      ? "bg-white/95 backdrop-blur-md border-b border-neutral-200"
      : "bg-transparent border-b border-transparent";
  // Starts 12px below top, settles to top: 0 on first scroll
  const topOffset = settled ? "top-0" : "top-3";
  // Hide: either pinned section requested it, or user scrolled down past threshold
  const hideClass = (hiddenByPin || navHidden) && !open ? "-translate-y-full" : "translate-y-0";

  return (
    <header
      className={[baseClasses, filledClasses, topOffset, hideClass].join(" ")}
      aria-hidden={(hiddenByPin || navHidden) && !open ? true : undefined}
    >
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
