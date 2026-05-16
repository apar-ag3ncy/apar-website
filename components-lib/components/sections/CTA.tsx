/**
 * components/sections/CTA.tsx
 *
 * Call-to-action section, the last block before the footer on most pages.
 *
 * Visual:
 *   - Large left-aligned heading with optional accent words in orange.
 *   - Body copy beneath.
 *   - Primary CTA (filled) and optional secondary (ghost).
 *   - Optional dark-on-light or light-on-dark theme.
 */

"use client";

import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { TextAnimation } from "@/components/animations/TextAnimation";

export interface CTAProps {
  /** Eyebrow label above the heading. */
  eyebrow?: string;
  /** Main heading. Use `\n` for forced line breaks. */
  heading: string;
  /** Highlight matches in orange. */
  accentWords?: string[];
  /** Supporting body copy. */
  body?: string;
  /** Primary action. */
  primary: { label: string; href: string };
  /** Optional secondary action (rendered as ghost). */
  secondary?: { label: string; href: string };
  /** Visual theme. Default `"light"` (white bg). */
  theme?: "light" | "dark";
  /** Section id, for nav anchors. */
  id?: string;
}

const themeClasses = {
  light: {
    section: "bg-white text-[#0A0A0B]",
    body: "text-[#2A2A2D]",
    eyebrow: "text-neutral-500",
    primary: "primary" as const,
  },
  dark: {
    section: "bg-[#0A0A0B] text-white",
    body: "text-neutral-300",
    eyebrow: "text-neutral-400",
    primary: "secondary" as const,
  },
};

/**
 * @example
 *   <CTA
 *     eyebrow="Have a brief?"
 *     heading={"Let's build\nsomething that matters."}
 *     accentWords={["matters"]}
 *     body="Two-week sprints, dedicated team, no agency theater."
 *     primary={{ label: "Start a project", href: "/contact" }}
 *     secondary={{ label: "View our work", href: "/projects" }}
 *   />
 */
export function CTA({
  eyebrow,
  heading,
  accentWords,
  body,
  primary,
  secondary,
  theme = "light",
  id,
}: CTAProps) {
  const t = themeClasses[theme];

  return (
    <section id={id} className={["py-24 md:py-40", t.section].join(" ")}>
      <Container size="7xl">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12">
          {/* Left rail — eyebrow */}
          <div className="md:col-span-4">
            {eyebrow && (
              <ScrollReveal variant="fade" fromY={16}>
                <p className={["text-xs uppercase tracking-[0.1em]", t.eyebrow].join(" ")}>
                  {eyebrow}
                </p>
              </ScrollReveal>
            )}
          </div>

          {/* Main content */}
          <div className="md:col-span-8">
            <TextAnimation
              as="h2"
              text={heading}
              granularity="line"
              duration="xl"
              accentWords={accentWords}
              className="font-semibold tracking-[-0.015em] leading-[1.02] text-[clamp(2.75rem,7vw,5.5rem)]"
            />
            {body && (
              <ScrollReveal variant="fade" fromY={24}>
                <p className={["mt-8 max-w-[52ch] text-lg md:text-xl leading-relaxed", t.body].join(" ")}>
                  {body}
                </p>
              </ScrollReveal>
            )}
            <ScrollReveal variant="fade" fromY={16}>
              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Button variant={t.primary} size="lg" href={primary.href}>
                  {primary.label}
                </Button>
                {secondary && (
                  <Button variant="ghost" size="lg" href={secondary.href}>
                    {secondary.label}
                  </Button>
                )}
              </div>
            </ScrollReveal>
          </div>
        </div>
      </Container>
    </section>
  );
}
