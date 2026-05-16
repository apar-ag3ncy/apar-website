# Apar A-Animation — Usage

Looping 400×400 GIF that cycles the letter "A" across eight scripts: English A, Hindi अ,
Gujarati આ, Tamil அ, Telugu ఆ, Bengali অ, French À, Spanish A. Orange `#FF6B35` on white,
~10s loop, cross-fade + scale transition between letters.

## What's in this folder

```
assets-output/
├── output/
│   ├── apar-a-animation.gif    # primary deliverable (~163 KB)
│   ├── apar-a-animation.webp   # animated WebP, smaller + sharper (~133 KB)
│   └── apar-a-animation.png    # animated PNG (APNG) fallback (~143 KB)
├── components/
│   └── AparAAnimation.tsx      # Next.js / React component
├── scripts/
│   └── generate-animation.mjs  # regenerates all three formats from SVG
└── USAGE.md
```

All three outputs are well under the 500 KB budget.

## Regenerating the assets

The generator is a single Node script that uses the project's existing `sharp` dependency
(no new packages). Run it from the repo root:

```bash
node assets-output/scripts/generate-animation.mjs
```

It will:

1. Build an SVG frame per animation step (8 hold frames + 5 transition frames per letter = 48 frames).
2. Rasterize each frame to PNG via Sharp (libvips + Pango for Indic text shaping).
3. Encode three animated outputs into `assets-output/output/`.

### Tuning

Knobs at the top of `generate-animation.mjs`:

| Constant               | Effect                                                          |
| ---------------------- | --------------------------------------------------------------- |
| `SIZE`                 | Output square size (default 400).                               |
| `BG` / `FG`            | Background and letter colors.                                   |
| `LETTERS[*].size`      | Per-letter font size (Indic glyphs are tuned slightly smaller). |
| `LETTERS[*].family`    | Font stack; ordered so macOS native fonts win first.            |
| `HOLD_DELAY_MS`        | How long each letter sits still (default 800 ms).               |
| `TRANSITION_FRAMES`    | Cross-fade frame count (default 5).                             |
| `TRANSITION_DELAY_MS`  | Per-transition-frame delay (default 80 ms — 5 × 80 = 400 ms).   |

Default total loop: `8 × (800 + 5 × 80) = 9600 ms`.

### Font requirements

Indic glyphs are shaped by Pango via the system font registry. The script targets the
fonts that ship with macOS — `Devanagari MT`, `Gujarati MT`, `Tamil MT`, `Telugu MT`,
`Bangla MT`. On Linux/CI, install equivalents (e.g. `fonts-noto-core`) before running:

```bash
apt-get install -y fonts-noto-core fonts-indic
```

The font stacks already fall back to `Noto Sans <Script>`.

## Using the React component

1. Copy `assets-output/output/apar-a-animation.gif` (and optionally
   `apar-a-animation.webp`) into your Next.js project's `public/` directory.
2. Copy `assets-output/components/AparAAnimation.tsx` into your `src/components/` folder.
3. Import and render:

```tsx
import AparAAnimation from '@/components/AparAAnimation';

export default function Hero() {
  return <AparAAnimation size={240} priority />;
}
```

### Props

| Prop         | Type      | Default                       | Notes                                                  |
| ------------ | --------- | ----------------------------- | ------------------------------------------------------ |
| `src`        | `string`  | `/apar-a-animation.gif`       | Public-relative path to the GIF.                       |
| `size`       | `number`  | `400`                         | Square render size in px.                              |
| `alt`        | `string`  | descriptive default           | Override for localization.                             |
| `preferWebp` | `boolean` | `false`                       | Serve animated WebP via `<picture>` with GIF fallback. |
| `priority`   | `boolean` | `false`                       | Pass-through to `next/image` priority hint.            |
| `className`  | `string`  | —                             | Applied to the outermost element.                      |

### Why `unoptimized`?

Per the Next.js 16 `next/image` docs, animated images should be served `unoptimized` —
otherwise the Image Optimization pipeline re-encodes them and the animation is lost. The
component sets this for you in the default (GIF) path. The `preferWebp` path uses a plain
`<picture>` for the same reason: `next/image` cannot drive a `<source>`-based format
fallback.

## Format guidance

- **GIF** — universal compatibility, largest by ~25%. Use for emails and embeds outside the site.
- **Animated WebP** — smallest and visually sharpest. Safe on all modern browsers; recommend this for in-app use via `preferWebp`.
- **APNG** — included as a fallback for tools that handle PNG only.
