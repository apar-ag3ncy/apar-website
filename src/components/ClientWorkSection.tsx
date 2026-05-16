'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef } from 'react';
import { Client } from '@/components/shared/types';
import ProjectCard from './ProjectCard';

gsap.registerPlugin(ScrollTrigger);

interface ClientWorkSectionProps {
  client: Client;
}

export default function ClientWorkSection({ client }: ClientWorkSectionProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const totalScroll = track.scrollWidth - track.clientWidth;

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: () => `+=${totalScroll}`,
      pin: true,
      scrub: 1,
      onUpdate: (self) => {
        gsap.set(track, {
          x: -totalScroll * self.progress,
          force3D: true,
        });
      },
    });

    return () => {
      trigger.kill();
    };
  }, []);

  return (
    <div ref={sectionRef} className="relative w-full h-screen overflow-hidden">
      <div className="absolute top-12 left-6 md:left-12 z-10">
        <div className="flex items-center gap-4 mb-2">
          <img
            src={client.logo}
            alt={client.name}
            className="w-10 h-10 rounded-full object-cover"
          />
          <h3 className="text-2xl md:text-3xl font-bold text-white">{client.name}</h3>
        </div>
        <p className="text-sm text-white/40">
          {client.works.length} project{client.works.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Horizontal scroll track */}
      <div
        ref={trackRef}
        className="absolute top-0 left-0 h-full flex items-center gap-8 px-6 md:px-12 pt-28"
        style={{ transform: 'translate3d(0,0,0)' }}
      >
        {client.works.map((project) => (
          <div key={project.id} className="flex-shrink-0 w-[350px] md:w-[450px]">
            <ProjectCard project={project} />
          </div>
        ))}
      </div>

      {/* Edge fades */}
      <div className="absolute top-0 left-0 bottom-0 w-16 bg-gradient-to-r from-black to-transparent pointer-events-none z-10" />
      <div className="absolute top-0 right-0 bottom-0 w-16 bg-gradient-to-l from-black to-transparent pointer-events-none z-10" />
    </div>
  );
}
