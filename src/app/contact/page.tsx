/**
 * app/contact/page.tsx — Contact (`/contact`)
 *
 * Minimal contact page. No form (yet) — primary action is a mailto:.
 * When a real contact form lands, replace the CTA block.
 */

import type { Metadata } from "next";

import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { TextAnimation } from "@/components/animations/TextAnimation";

import { buildPageMetadata, SITE } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact",
  description: "Start a project with Apar. We answer every inbound personally.",
  path: "/contact",
});

export const dynamic = "force-static";

const EMAIL = "hello@apar.studio";

export default function ContactPage() {
  return (
    <section className="bg-white text-[#0A0A0B] pt-24 md:pt-40 pb-24 md:pb-40 min-h-[80vh] flex items-center">
      <Container size="7xl">
        <div className="md:grid md:grid-cols-12 md:gap-16">
          <div className="md:col-span-7">
            <ScrollReveal variant="fade" fromY={16}>
              <p className="text-xs uppercase tracking-[0.1em] text-neutral-500">
                Contact
              </p>
            </ScrollReveal>

            <TextAnimation
              as="h1"
              text={"Send a brief,\nan idea,\nor a question."}
              granularity="line"
              duration="hero"
              accentWords={["idea"]}
              className="mt-6 font-semibold tracking-[-0.025em] leading-[0.98] text-[clamp(2.75rem,8vw,6rem)]"
            />

            <ScrollReveal variant="fade" fromY={24}>
              <p className="mt-8 max-w-[52ch] text-lg md:text-xl leading-relaxed text-[#2A2A2D]">
                We read every inbound and answer personally. Tell us what
                you&rsquo;re working on — even if it&rsquo;s still half-formed.
              </p>
            </ScrollReveal>

            <ScrollReveal variant="fade" fromY={16}>
              <div className="mt-12 flex flex-wrap items-center gap-4">
                <Button variant="primary" size="lg" href={`mailto:${EMAIL}`}>
                  {EMAIL}
                </Button>
                <Button variant="ghost" size="lg" href="/projects">
                  View our work
                </Button>
              </div>
            </ScrollReveal>
          </div>

          <aside className="md:col-span-4 md:col-start-9 mt-16 md:mt-4">
            <ScrollReveal variant="fade" fromY={16}>
              <div className="flex flex-col gap-8">
                <div>
                  <p className="text-xs uppercase tracking-[0.1em] text-neutral-500 mb-2">
                    Studio
                  </p>
                  <p className="text-base md:text-lg leading-relaxed">
                    {SITE.name}
                    <br />
                    Mumbai · Remote
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.1em] text-neutral-500 mb-2">
                    New business
                  </p>
                  <a
                    href={`mailto:${EMAIL}`}
                    className="text-base md:text-lg hover:text-[#FF6B35] transition-colors duration-300"
                  >
                    {EMAIL}
                  </a>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.1em] text-neutral-500 mb-2">
                    Press
                  </p>
                  <a
                    href="mailto:press@apar.studio"
                    className="text-base md:text-lg hover:text-[#FF6B35] transition-colors duration-300"
                  >
                    press@apar.studio
                  </a>
                </div>
              </div>
            </ScrollReveal>
          </aside>
        </div>
      </Container>
    </section>
  );
}
