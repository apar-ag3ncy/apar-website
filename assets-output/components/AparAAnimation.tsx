import Image from 'next/image';

export type AparAAnimationProps = {
  /**
   * Public-relative path to the animated GIF asset (default: '/apar-a-animation.gif').
   * Place the GIF — and optionally a same-named .webp sibling — inside your `public/` folder.
   */
  src?: string;
  /** Square render size in pixels. The source asset is 400×400 and scales cleanly. */
  size?: number;
  /** Accessible label. Defaults to a description of the looping multilingual A. */
  alt?: string;
  /**
   * When true, render a `<picture>` that serves the animated WebP to supporting browsers
   * and falls back to the GIF. The WebP path is derived by swapping the `.gif` extension.
   */
  preferWebp?: boolean;
  /** Pass-through className for the outermost element. */
  className?: string;
  /** Hint Next.js to prioritize loading (useful when this is part of an LCP hero). */
  priority?: boolean;
};

export default function AparAAnimation({
  src = '/apar-a-animation.gif',
  size = 400,
  alt = 'Apar logo: the letter A cycling through eight languages',
  preferWebp = false,
  className,
  priority = false,
}: AparAAnimationProps) {
  if (preferWebp) {
    const webpSrc = src.replace(/\.gif$/i, '.webp');
    // Plain <picture> + <img> because next/image cannot drive a <source>-based fallback.
    return (
      <picture className={className}>
        <source srcSet={webpSrc} type="image/webp" />
        <img
          src={src}
          width={size}
          height={size}
          alt={alt}
          decoding="async"
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
        />
      </picture>
    );
  }

  // Animated GIF: `unoptimized` keeps Next from re-encoding away the animation.
  return (
    <Image
      src={src}
      width={size}
      height={size}
      alt={alt}
      unoptimized
      priority={priority}
      className={className}
    />
  );
}
