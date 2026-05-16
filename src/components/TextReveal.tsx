'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef } from 'react';

gsap.registerPlugin(ScrollTrigger);

interface TextRevealProps {
  text: string;
  delay?: number;
  stagger?: number;
  className?: string;
}

export default function TextReveal({
  text,
  delay = 0,
  stagger = 0.05,
  className = '',
}: TextRevealProps) {
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const words = container.querySelectorAll<HTMLElement>('.text-reveal-word');
    gsap.set(words, { clipPath: 'inset(100% 0 0 0)', opacity: 0 });

    const trigger = ScrollTrigger.create({
      trigger: container,
      start: 'top 80%',
      onEnter: () => {
        gsap.to(words, {
          clipPath: 'inset(0% 0 0 0)',
          opacity: 1,
          duration: 0.6,
          stagger,
          delay,
          ease: 'power2.out',
        });
      },
      once: true,
    });

    return () => {
      trigger.kill();
    };
  }, [delay, stagger]);

  const words = text.split(' ');

  return (
    <span ref={containerRef} className={`inline ${className}`}>
      {words.map((word, i) => (
        <span
          key={i}
          className="text-reveal-word inline-block mr-[0.3em]"
          style={{ willChange: 'clip-path' }}
        >
          {word}
        </span>
      ))}
    </span>
  );
}
