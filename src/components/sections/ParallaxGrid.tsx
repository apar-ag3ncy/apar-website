'use client';

import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef, useState, useCallback } from 'react';
import { MOCK_PROJECTS } from '@/lib/constants';

gsap.registerPlugin(ScrollTrigger, Flip);

interface GridItem {
  id: string;
  title: string;
  image: string;
  category: string;
  depth: number;
  gridArea: string;
  offsetY: number;
}

const GRID_ITEMS: GridItem[] = [
  { ...MOCK_PROJECTS[0], depth: 0.3, gridArea: '1 / 1 / 2 / 2', offsetY: 0 },
  { ...MOCK_PROJECTS[1], depth: 0.7, gridArea: '1 / 2 / 3 / 4', offsetY: -40 },
  { ...MOCK_PROJECTS[2], depth: 0.4, gridArea: '2 / 1 / 4 / 2', offsetY: -20 },
  { ...MOCK_PROJECTS[3], depth: 0.8, gridArea: '3 / 2 / 4 / 3', offsetY: 20 },
  { ...MOCK_PROJECTS[4], depth: 0.5, gridArea: '3 / 3 / 5 / 4', offsetY: -30 },
  { ...MOCK_PROJECTS[5], depth: 0.6, gridArea: '4 / 1 / 5 / 3', offsetY: 10 },
];

export default function ParallaxGrid() {
  const gridRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);

  const handleExpand = useCallback((id: string) => {
    const grid = gridRef.current;
    if (!grid) return;

    const cards = cardsRef.current.filter(Boolean) as HTMLDivElement[];
    flipStateRef.current = Flip.getState(cards);
    setExpandedId(id);
  }, []);

  const handleCollapse = useCallback(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const cards = cardsRef.current.filter(Boolean) as HTMLDivElement[];
    flipStateRef.current = Flip.getState(cards);
    setExpandedId(null);
  }, []);

  useEffect(() => {
    if (flipStateRef.current) {
      const cards = cardsRef.current.filter(Boolean) as HTMLDivElement[];
      Flip.from(flipStateRef.current, {
        targets: cards,
        duration: 0.6,
        ease: 'power2.inOut',
        absolute: true,
        onComplete: () => {
          flipStateRef.current = null;
        },
      });
    }
  }, [expandedId]);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    if (isMobile) return;

    const cards = cardsRef.current.filter(Boolean) as HTMLDivElement[];
    const triggers: ScrollTrigger[] = [];

    cards.forEach((card, i) => {
      const item = GRID_ITEMS[i];
      if (!item) return;

      // Entrance animation
      gsap.set(card, { opacity: 0, y: 60 });

      const entranceTrigger = ScrollTrigger.create({
        trigger: card,
        start: 'top 85%',
        onEnter: () => {
          gsap.to(card, {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power2.out',
          });
        },
        once: true,
      });
      triggers.push(entranceTrigger);

      // Parallax scroll
      const parallaxTrigger = ScrollTrigger.create({
        trigger: card,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          if (expandedId) return;
          const yOffset = (self.progress - 0.5) * 100 * item.depth;
          gsap.set(card, {
            y: yOffset,
            force3D: true,
          });
        },
      });
      triggers.push(parallaxTrigger);
    });

    return () => {
      triggers.forEach((t) => t.kill());
    };
  }, [expandedId]);

  // ESC key to close expanded card
  useEffect(() => {
    if (!expandedId) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleCollapse();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [expandedId, handleCollapse]);

  return (
    <section className="relative w-full py-32 px-6 md:px-12 lg:px-24 overflow-hidden">
      <div className="max-w-7xl mx-auto mb-16">
        <h2 className="text-4xl md:text-6xl font-bold text-white tracking-tight">
          Our Work
        </h2>
        <p className="mt-4 text-lg text-white/50 max-w-xl">
          A curated selection of projects that define our craft.
        </p>
      </div>

      <div
        ref={gridRef}
        className="relative max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6"
        style={{ transform: 'translate3d(0,0,0)' }}
      >
        {GRID_ITEMS.map((item, i) => (
          <div
            key={item.id}
            ref={(el) => { cardsRef.current[i] = el; }}
            data-flip-id={item.id}
            className={`
              relative overflow-hidden rounded-xl cursor-pointer group
              ${expandedId === item.id
                ? 'fixed inset-4 z-50 md:inset-12'
                : ''
              }
            `}
            style={{
              gridArea: expandedId ? undefined : item.gridArea,
              marginTop: expandedId ? undefined : item.offsetY,
              transform: 'translate3d(0,0,0)',
            }}
            onClick={() => expandedId === item.id ? handleCollapse() : handleExpand(item.id)}
          >
            <div className="relative w-full h-full min-h-[300px] md:min-h-[400px]">
              <img
                src={item.image}
                alt={item.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

              <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
                <span className="inline-block px-3 py-1 text-xs font-medium tracking-wider uppercase text-white/80 bg-white/10 backdrop-blur-sm rounded-full mb-3">
                  {item.category}
                </span>
                <h3 className="text-xl md:text-2xl font-bold text-white leading-tight">
                  {item.title}
                </h3>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Overlay backdrop when expanded */}
      {expandedId && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          onClick={handleCollapse}
        />
      )}
    </section>
  );
}
