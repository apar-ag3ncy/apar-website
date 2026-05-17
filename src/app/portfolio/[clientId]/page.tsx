/**
 * app/portfolio/[clientId]/page.tsx — Client portfolio (`/portfolio/[clientId]`)
 *
 * Dynamic route showing a single client's work in a horizontal scroll layout.
 * Uses MOCK_CLIENTS from lib/constants for data until a real CMS is wired up.
 *
 * Next.js 16: params is async (Promise<{ clientId: string }>).
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CTA } from "@/components/sections/CTA";
import { Container } from "@/components/ui/Container";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { TextAnimation } from "@/components/animations/TextAnimation";
import ClientWorkSection from "@/components/ClientWorkSection";

import { MOCK_CLIENTS } from "@/lib/constants";
import { buildPageMetadata } from "@/lib/seo";

interface PageParams {
  params: Promise<{ clientId: string }>;
}

export async function generateStaticParams(): Promise<Array<{ clientId: string }>> {
  return MOCK_CLIENTS.map((client) => ({ clientId: client.id }));
}

export async function generateMetadata({ params }: PageParams): Promise<Metadata> {
  const { clientId } = await params;
  const client = MOCK_CLIENTS.find((c) => c.id === clientId);
  if (!client) return { title: "Client not found — Apar" };
  return buildPageMetadata({
    title: client.name,
    description: `Selected work for ${client.name} — by Apar.`,
    path: `/portfolio/${clientId}`,
  });
}

export const dynamic = "force-static";

export default async function ClientPortfolioPage({ params }: PageParams) {
  const { clientId } = await params;
  const client = MOCK_CLIENTS.find((c) => c.id === clientId);
  if (!client) notFound();

  return (
    <>
      {/* Client header */}
      <section className="bg-white pt-24 md:pt-40 pb-12 md:pb-20">
        <Container size="7xl">
          <ScrollReveal variant="fade" fromY={16}>
            <p className="text-xs uppercase tracking-[0.1em] text-neutral-500">
              Client
            </p>
          </ScrollReveal>

          <div className="flex items-center gap-6 mt-6">
            <img
              src={client.logo}
              alt={client.name}
              className="w-16 h-16 rounded-full object-cover"
            />
            <TextAnimation
              as="h1"
              text={client.name}
              granularity="word"
              duration="hero"
              className="font-semibold tracking-[-0.025em] leading-[0.98] text-[clamp(2.75rem,8vw,5rem)] text-[#0A0A0B]"
            />
          </div>

          <ScrollReveal variant="fade" fromY={24}>
            <p className="mt-6 max-w-[52ch] text-lg md:text-xl leading-relaxed text-[#2A2A2D]">
              {client.works.length} project{client.works.length !== 1 ? "s" : ""} delivered for {client.name}.
            </p>
          </ScrollReveal>
        </Container>
      </section>

      {/* Horizontal scroll work section */}
      <div className="bg-[#0A0A0B]">
        <ClientWorkSection client={client} />
      </div>

      <CTA
        eyebrow="Inspired?"
        heading={"Let's create something\nlike this together."}
        accentWords={["together"]}
        body="Every project starts with a conversation. Tell us what you're working on."
        primary={{ label: "Start a project", href: "/contact" }}
        secondary={{ label: "View all work", href: "/projects" }}
        theme="light"
      />
    </>
  );
}
