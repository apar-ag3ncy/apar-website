'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef } from 'react';
import { MOCK_PROJECTS } from '@/lib/constants';

gsap.registerPlugin(ScrollTrigger);

const featuredProjects = MOCK_PROJECTS.filter((p) => p.featured);

export default function FeaturedWork() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const cards = cardsRef.current.filter(Boolean) as HTMLDivElement[];
    const triggers: ScrollTrigger[] = [];

    cards.forEach((card) => {
      const image = card.querySelector<HTMLElement>('.featured-image');
      const tags = card.querySelectorAll<HTMLElement>('.featured-tag');
      const titleWords = card.querySelectorAll<HTMLElement>('.featured-title-word');
      const description = card.querySelector<HTMLElement>('.featured-description');

      // Set initial states
      if (image) gsap.set(image, { opacity: 0, scale: 1.05 });
      gsap.set(tags, { clipPath: 'inset(100% 0 0 0)', opacity: 0 });
      gsap.set(titleWords, { clipPath: 'inset(100% 0 0 0)', opacity: 0 });
      if (description) gsap.set(description, { clipPath: 'inset(100% 0 0 0)', opacity: 0 });

      const tl = gsap.timeline({ paused: true });

      // Image fade in
      if (image) {
        tl.to(image, {
          opacity: 1,
          scale: 1,
          duration: 0.8,
          ease: 'power2.out',
        }, 0);
      }

      // Tags reveal
      tl.to(tags, {
        clipPath: 'inset(0% 0 0 0)',
        opacity: 1,
        duration: 0.5,
        stagger: 0.05,
        ease: 'power2.out',
      }, 0.1);

      // Title word reveal
      tl.to(titleWords, {
        clipPath: 'inset(0% 0 0 0)',
        opacity: 1,
        duration: 0.6,
        stagger: 0.05,
        ease: 'power2.out',
      }, 0.2);

      // Description reveal
      if (description) {
        tl.to(description, {
          clipPath: 'inset(0% 0 0 0)',
          opacity: 1,
          duration: 0.6,
          ease: 'power2.out',
        }, 0.35);
      }

      const trigger = ScrollTrigger.create({
        trigger: card,
        start: 'top 75%',
        onEnter: () => tl.play(),
        onLeaveBack: () => tl.reverse(),
      });
      triggers.push(trigger);
    });

    return () => {
      triggers.forEach((t) => t.kill());
    };
  }, []);

  return (
    <section ref={sectionRef} className="relative w-full py-32 px-6 md:px-12 lg:px-24">
      <div className="max-w-7xl mx-auto">
        <div className="mb-20">
          <h2 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white tracking-tight">
            Featured Work
          </h2>
          <p className="mt-4 text-lg text-white/50 max-w-xl">
            Award-winning projects that showcase our expertise across design, development, and strategy.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-16">
          {featuredProjects.map((project, i) => (
            <div
              key={project.id}
              ref={(el) => { cardsRef.current[i] = el; }}
              className="group"
            >
              <div className="relative overflow-hidden rounded-xl mb-6">
                <img
                  src={project.image}
                  alt={project.title}
                  className="featured-image w-full aspect-[4/3] object-cover transition-transform duration-700 group-hover:scale-105"
                  style={{ willChange: 'transform, opacity' }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="featured-tag inline-block px-3 py-1 text-xs font-medium tracking-wider uppercase text-white/70 border border-white/20 rounded-full"
                    style={{ willChange: 'clip-path' }}
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <h3 className="text-2xl md:text-3xl font-bold text-white leading-tight mb-3">
                {project.title.split(' ').map((word, wi) => (
                  <span
                    key={wi}
                    className="featured-title-word inline-block mr-[0.3em]"
                    style={{ willChange: 'clip-path' }}
                  >
                    {word}
                  </span>
                ))}
              </h3>

              <p
                className="featured-description text-base text-white/60 leading-relaxed max-w-md"
                style={{ willChange: 'clip-path' }}
              >
                {project.description}
              </p>

              {project.metrics && (
                <div className="mt-6 flex gap-8">
                  {project.metrics.map((metric) => (
                    <div key={metric.label}>
                      <div className="text-2xl font-bold text-white">{metric.value}</div>
                      <div className="text-sm text-white/40">{metric.label}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
