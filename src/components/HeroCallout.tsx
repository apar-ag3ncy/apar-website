'use client';

import Link from 'next/link';

interface HeroCalloutProps {
  headline?: string;
  subheading?: string;
  ctaLabel?: string;
  ctaHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
}

export default function HeroCallout({
  headline = "Let's build something extraordinary",
  subheading = 'We partner with ambitious brands to create digital experiences that drive growth and leave lasting impressions.',
  ctaLabel = 'Start a Project',
  ctaHref = '/contact',
  secondaryLabel,
  secondaryHref,
}: HeroCalloutProps) {
  return (
    <section className="relative w-full py-32 md:py-48 px-6">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white tracking-tight leading-tight">
          {headline}
        </h2>
        <p className="mt-6 text-lg md:text-xl text-white/60 max-w-2xl mx-auto leading-relaxed">
          {subheading}
        </p>
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href={ctaHref}
            className="inline-flex items-center px-8 py-4 text-base font-medium text-black bg-white rounded-full transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-white/20"
          >
            {ctaLabel}
          </Link>
          {secondaryLabel && secondaryHref && (
            <Link
              href={secondaryHref}
              className="inline-flex items-center px-8 py-4 text-base font-medium text-white/70 hover:text-white transition-colors duration-200"
            >
              {secondaryLabel}
              <span className="ml-2">&rarr;</span>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
