'use client';

interface BadgeProps {
  label: string;
  variant?: 'default' | 'success' | 'warning' | 'error';
  size?: 'sm' | 'md';
}

const VARIANT_STYLES = {
  default: 'bg-white/10 text-white/70',
  success: 'bg-emerald-500/10 text-emerald-400',
  warning: 'bg-amber-500/10 text-amber-400',
  error: 'bg-red-500/10 text-red-400',
};

const SIZE_STYLES = {
  sm: 'px-2 py-0.5 text-[10px]',
  md: 'px-3 py-1 text-xs',
};

export default function Badge({ label, variant = 'default', size = 'md' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center justify-center font-medium tracking-wider uppercase rounded-full ${VARIANT_STYLES[variant]} ${SIZE_STYLES[size]}`}
    >
      {label}
    </span>
  );
}
