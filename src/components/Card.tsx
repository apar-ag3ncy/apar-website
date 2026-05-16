'use client';

import { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

export default function Card({ children, className = '', onClick }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={`
        rounded-2xl bg-white/[0.02] border border-white/5 p-6
        transition-all duration-300
        hover:bg-white/[0.04] hover:border-white/10 hover:shadow-lg
        ${onClick ? 'cursor-pointer' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
}
