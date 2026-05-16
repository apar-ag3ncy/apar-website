/**
 * src/components/ALetterAnimation.tsx
 *
 * Multilingual A-letter logo. Renders the GIF at
 * /public/animations/apar-a-animation.gif when present, with a styled
 * letter-A fallback for the period before the asset exists.
 *
 * The fallback renders a single orange "A" in the brand display style so
 * the navigation still has presence on every page during early build.
 */

"use client";

import Image from "next/image";
import { useState } from "react";

export interface ALetterAnimationProps {
  /** Square render size in px. Default 32. */
  size?: number;
  /** Class applied to the outer span. */
  className?: string;
  /** Override the GIF path. Default /animations/apar-a-animation.gif. */
  src?: string;
  /** Alt text for the GIF. */
  alt?: string;
  /** When true, force the text fallback regardless of asset presence. */
  forceFallback?: boolean;
}

/**
 * @example
 *   <ALetterAnimation size={36} />
 *
 * Used inside `<Navigation logo={<ALetterAnimation />}>` to add an animated
 * mark to the logo slot.
 */
export function ALetterAnimation({
  size = 32,
  className,
  src = "/animations/apar-a-animation.gif",
  alt = "Apar",
  forceFallback = false,
}: ALetterAnimationProps) {
  const [failed, setFailed] = useState(forceFallback);

  return (
    <span
      aria-label={alt}
      className={[
        "inline-flex items-center justify-center align-middle",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={{ width: size, height: size }}
    >
      {failed ? <LetterFallback size={size} /> : (
        <Image
          src={src}
          alt={alt}
          width={size}
          height={size}
          unoptimized
          priority
          onError={() => setFailed(true)}
          className="object-contain"
        />
      )}
    </span>
  );
}

/**
 * Styled-text fallback. Renders a single bold "A" in brand orange when the
 * animated GIF is missing or fails to load.
 */
function LetterFallback({ size }: { size: number }) {
  return (
    <span
      aria-hidden
      className="inline-flex items-center justify-center select-none"
      style={{
        width: size,
        height: size,
        // Letter glyph sized to fit the box with subtle optical adjustment.
        fontSize: Math.round(size * 0.92),
        lineHeight: 1,
        fontWeight: 700,
        letterSpacing: "-0.04em",
        color: "#FF6B35",
        fontFamily: "var(--font-geist-sans, system-ui, sans-serif)",
      }}
    >
      A
    </span>
  );
}
