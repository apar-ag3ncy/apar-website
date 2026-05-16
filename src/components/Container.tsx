'use client';

import { ReactNode } from 'react';

interface ContainerProps {
  children: ReactNode;
  className?: string;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl';
}

const MAX_WIDTH_STYLES = {
  sm: 'max-w-3xl',
  md: 'max-w-5xl',
  lg: 'max-w-6xl',
  xl: 'max-w-7xl',
};

export default function Container({ children, className = '', maxWidth = 'xl' }: ContainerProps) {
  return (
    <div className={`w-full mx-auto px-6 md:px-12 ${MAX_WIDTH_STYLES[maxWidth]} ${className}`}>
      {children}
    </div>
  );
}
