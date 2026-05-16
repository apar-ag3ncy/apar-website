/**
 * app/layout.tsx — Root layout (Server Component)
 *
 * Owns <html> and <body>, imports global CSS, loads fonts, sets default SEO
 * metadata. The interactive chrome (Lenis smooth-scroll, Navigation, Footer)
 * lives inside the client `<Layout>` wrapper from src/components/layout.
 *
 * Why is `<Layout>` a child instead of a layout.tsx itself?
 *   - Root layout must be a Server Component (Next.js requirement).
 *   - Lenis + Framer Motion need a Client Component boundary.
 *   - The cleanest split is: server root owns HTML; client wrapper owns motion.
 */

import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { Layout } from "@/components/layout/Layout";
import { buildPageMetadata } from "@/lib/seo";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = buildPageMetadata({ path: "/" });

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0b" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      // Next.js 16 no longer overrides scroll-behavior on navigation.
      // Setting this attribute restores the snappier route-change behavior
      // when CSS scroll-behavior: smooth is in play.
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-white text-[#0A0A0B] flex flex-col">
        <Layout>{children}</Layout>
      </body>
    </html>
  );
}
