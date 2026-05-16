'use client';

interface DividerProps {
  className?: string;
  orientation?: 'horizontal' | 'vertical';
}

export default function Divider({ className = '', orientation = 'horizontal' }: DividerProps) {
  if (orientation === 'vertical') {
    return <div className={`w-px h-full bg-white/10 ${className}`} />;
  }
  return <div className={`w-full h-px bg-white/10 ${className}`} />;
}
