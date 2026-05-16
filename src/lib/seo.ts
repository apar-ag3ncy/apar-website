/**
 * lib/seo.ts
 *
 * Metadata builders for Next.js App Router pages. Two flavors:
 *   - buildPageMetadata({ title, description, path, ogImage? })
 *   - buildProjectMetadata(project)
 *
 * Both return a fully-formed Next.js `Metadata` object (no chained spreads
 * required at the call site). Pages should compose, not concatenate.
 */

import type { Metadata } from "next";

import type { Project } from "@/types";

const SITE_NAME = "Apar";
const SITE_TAGLINE = "Bold Ideas, Brought to Life.";
const SITE_DESCRIPTION =
  "A creative studio designing brands, products, and experiences with intention.";

// In production this would come from env. For now, hardcode a sensible default.
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://apar.studio";

const DEFAULT_OG = "/og/default.png";

export interface PageMetadataInput {
  title?: string;
  description?: string;
  /** Path the page lives at (e.g. "/projects"). Used for canonical + OG URL. */
  path: string;
  /** Custom OG image path or URL. */
  ogImage?: string;
  /** Exclude from search engines. */
  noIndex?: boolean;
}

export function buildPageMetadata({
  title,
  description = SITE_DESCRIPTION,
  path,
  ogImage = DEFAULT_OG,
  noIndex = false,
}: PageMetadataInput): Metadata {
  const fullTitle = title ? `${title} — ${SITE_NAME}` : `${SITE_NAME} — ${SITE_TAGLINE}`;
  const canonical = `${SITE_URL}${path === "/" ? "" : path}`;
  const ogImageUrl = ogImage.startsWith("http") ? ogImage : `${SITE_URL}${ogImage}`;

  return {
    title: fullTitle,
    description,
    metadataBase: new URL(SITE_URL),
    alternates: { canonical },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      url: canonical,
      images: [{ url: ogImageUrl, width: 1200, height: 630, alt: title ?? SITE_NAME }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [ogImageUrl],
    },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}

export function buildProjectMetadata(project: Project): Metadata {
  const title = project.title;
  const description = project.description;
  const path = `/projects/${project.slug}`;
  const ogImage = project.cover.src;
  return buildPageMetadata({ title, description, path, ogImage });
}

/* Re-export site constants for use elsewhere. */
export const SITE = {
  name: SITE_NAME,
  tagline: SITE_TAGLINE,
  description: SITE_DESCRIPTION,
  url: SITE_URL,
};
