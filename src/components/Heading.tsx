'use client';

import { ReactNode } from 'react';

interface HeadingProps {
  level: 'h1' | 'h2' | 'h3' | 'h4';
  children: ReactNode;
  className?: string;
}

const LEVEL_STYLES = {
  h1: 'text-5xl md:text-7xl lg:text-8xl',
  h2: 'text-4xl md:text-5xl lg:text-6xl',
  h3: 'text-2xl md:text-3xl lg:text-4xl',
  h4: 'text-xl md:text-2xl',
};

export default function Heading({ level, children, className = '' }: HeadingProps) {
  const Tag = level;
  return (
    <Tag className={`font-bold text-white tracking-tight ${LEVEL_STYLES[level]} ${className}`}>
      {children}
    </Tag>
  );
}
