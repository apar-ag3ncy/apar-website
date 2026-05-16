import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '..', 'output');

const SIZE = 400;
const BG = '#FFFFFF';
const FG = '#FF6B35';

const LETTERS = [
  { char: 'A',  family: '"Helvetica Neue", "Arial", sans-serif',                size: 260, label: 'english'  },
  { char: 'अ',  family: '"Devanagari MT", "Noto Sans Devanagari", sans-serif',  size: 240, label: 'hindi'    },
  { char: 'આ',  family: '"Gujarati MT", "Noto Sans Gujarati", sans-serif',      size: 240, label: 'gujarati' },
  { char: 'அ',  family: '"Tamil MT", "Noto Sans Tamil", sans-serif',            size: 240, label: 'tamil'    },
  { char: 'ఆ',  family: '"Telugu MT", "Noto Sans Telugu", sans-serif',          size: 240, label: 'telugu'   },
  { char: 'অ',  family: '"Bangla MT", "Noto Sans Bengali", sans-serif',         size: 240, label: 'bengali'  },
  { char: 'À',  family: '"Helvetica Neue", "Arial", sans-serif',                size: 260, label: 'french'   },
  { char: 'A',  family: '"Helvetica Neue", "Arial", sans-serif',                size: 260, label: 'spanish'  },
];

const HOLD_DELAY_MS = 800;
const TRANSITION_FRAMES = 5;
const TRANSITION_DELAY_MS = 80;

const xmlEscape = (s) => s.replace(/[<>&"']/g, (c) => ({
  '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;',
}[c]));

const easeInOutCubic = (t) => t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2;

function letterLayer(letter, { opacity, scale }) {
  if (!letter || opacity <= 0.001) return '';
  const cx = SIZE / 2;
  const cy = SIZE / 2;
  return `<g transform="translate(${cx} ${cy}) scale(${scale.toFixed(4)})" opacity="${opacity.toFixed(4)}">
    <text x="0" y="0" font-family='${letter.family}' font-size="${letter.size}" font-weight="700"
          fill="${FG}" text-anchor="middle" dominant-baseline="central">${xmlEscape(letter.char)}</text>
  </g>`;
}

function svgFrame({ outgoing, outOpacity, outScale, incoming, inOpacity, inScale }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}">
    <rect width="${SIZE}" height="${SIZE}" fill="${BG}"/>
    ${letterLayer(outgoing, { opacity: outOpacity, scale: outScale })}
    ${letterLayer(incoming, { opacity: inOpacity, scale: inScale })}
  </svg>`;
}

async function rasterize(svg) {
  // PNG output: encodes dimensions in the buffer so `join` mode can autodetect each page.
  return sharp(Buffer.from(svg), { density: 144 })
    .resize(SIZE, SIZE)
    .png({ compressionLevel: 0 })
    .toBuffer();
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });

  const frames = [];
  const delays = [];

  for (let i = 0; i < LETTERS.length; i++) {
    const cur = LETTERS[i];
    const next = LETTERS[(i + 1) % LETTERS.length];

    // Steady hold: just the current letter at full opacity.
    frames.push(await rasterize(svgFrame({
      outgoing: cur,  outOpacity: 1, outScale: 1,
      incoming: null, inOpacity: 0,  inScale: 1,
    })));
    delays.push(HOLD_DELAY_MS);

    // Cross-fade + scale transition into the next letter.
    for (let t = 1; t <= TRANSITION_FRAMES; t++) {
      const p = t / (TRANSITION_FRAMES + 1);
      const e = easeInOutCubic(p);
      frames.push(await rasterize(svgFrame({
        outgoing: cur,  outOpacity: 1 - e,        outScale: 1 - 0.3 * e,
        incoming: next, inOpacity: e,             inScale: 0.7 + 0.3 * e,
      })));
      delays.push(TRANSITION_DELAY_MS);
    }
  }

  const totalFrames = frames.length;
  const totalMs = delays.reduce((a, b) => a + b, 0);
  console.log(`Frames: ${totalFrames} | total: ${totalMs}ms (${(totalMs/1000).toFixed(2)}s)`);

  // Sharp's `join` mode declares the inputs as separate animation pages up front,
  // sidestepping per-format max-dimension limits on the intermediate raw buffer.
  const makePipeline = () => sharp(frames, { join: { across: 1, animated: true } });

  const gifOut  = path.join(OUT_DIR, 'apar-a-animation.gif');
  const webpOut = path.join(OUT_DIR, 'apar-a-animation.webp');
  const apngOut = path.join(OUT_DIR, 'apar-a-animation.png');

  await makePipeline()
    .gif({ delay: delays, loop: 0, effort: 10, dither: 1.0, interFrameMaxError: 0 })
    .toFile(gifOut);

  await makePipeline()
    .webp({ delay: delays, loop: 0, quality: 80, effort: 6, smartSubsample: true })
    .toFile(webpOut);

  await makePipeline()
    .png({ delay: delays, loop: 0, compressionLevel: 9, palette: true })
    .toFile(apngOut);

  for (const f of [gifOut, webpOut, apngOut]) {
    const st = await fs.stat(f);
    console.log(`${path.basename(f).padEnd(28)} ${(st.size/1024).toFixed(1).padStart(7)} KB`);
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
