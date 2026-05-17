/**
 * Generate animated A-letter logo GIF
 * Run: node scripts/generate-a-letter.js
 */

const { createCanvas } = require('canvas');
const GIFEncoder = require('gif-encoder-2');
const fs = require('fs');
const path = require('path');

const WIDTH = 400;
const HEIGHT = 400;
const FRAME_COUNT = 48;
const DELAY = 50; // ms between frames (20fps for smaller file)

const outputDir = path.join(__dirname, '..', 'public', 'animations');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

const outputPath = path.join(outputDir, 'apar-a-animation.gif');

const encoder = new GIFEncoder(WIDTH, HEIGHT, 'neuquant', true);
encoder.setDelay(DELAY);
encoder.setRepeat(0);
encoder.setTransparent(0x000000);
encoder.start();

const canvas = createCanvas(WIDTH, HEIGHT);
const ctx = canvas.getContext('2d');

function easeInOut(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function drawFrame(frameIndex) {
  const progress = frameIndex / FRAME_COUNT;

  ctx.clearRect(0, 0, WIDTH, HEIGHT);

  const cx = WIDTH / 2;
  const cy = HEIGHT / 2;

  // Phase calculations (overlapping for smoothness)
  const drawPhase = Math.min(1, progress * 3.5);
  const rotatePhase = Math.max(0, Math.min(1, (progress - 0.3) * 2.5));
  const breathePhase = Math.max(0, Math.min(1, (progress - 0.55) * 3));
  const colorPhase = Math.max(0, Math.min(1, (progress - 0.7) * 3.5));

  // Rotation (full 360)
  const rotation = easeInOut(rotatePhase) * Math.PI * 2;

  // Scale (breathing effect)
  const breatheAmount = Math.sin(easeInOut(breathePhase) * Math.PI * 2) * 0.1;
  const scale = 1 + breatheAmount;

  // Color transition: brand orange -> deep purple -> back
  const colorT = easeInOut(colorPhase);
  const r = Math.round(lerp(255, 130, colorT));
  const g = Math.round(lerp(107, 60, colorT));
  const b = Math.round(lerp(53, 200, colorT));
  const color = `rgb(${r}, ${g}, ${b})`;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.scale(scale, scale);

  // Draw the A letter
  const drawProgress = easeInOut(drawPhase);
  const aHeight = 150;
  const aWidth = 110;

  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = color;

  if (drawProgress > 0) {
    // Left leg
    const leftProgress = Math.min(1, drawProgress * 2.5);
    ctx.beginPath();
    ctx.moveTo(0, -aHeight / 2);
    ctx.lineTo(
      -aWidth / 2 * leftProgress,
      -aHeight / 2 + aHeight * leftProgress
    );
    ctx.stroke();
  }

  if (drawProgress > 0.3) {
    // Right leg
    const rightProgress = Math.min(1, (drawProgress - 0.3) * 2.5);
    ctx.beginPath();
    ctx.moveTo(0, -aHeight / 2);
    ctx.lineTo(
      aWidth / 2 * rightProgress,
      -aHeight / 2 + aHeight * rightProgress
    );
    ctx.stroke();
  }

  if (drawProgress > 0.6) {
    // Crossbar
    const crossProgress = Math.min(1, (drawProgress - 0.6) * 2.5);
    const crossY = 15;
    const crossHalfWidth = aWidth * 0.32;
    ctx.beginPath();
    ctx.moveTo(-crossHalfWidth, crossY);
    ctx.lineTo(-crossHalfWidth + crossHalfWidth * 2 * crossProgress, crossY);
    ctx.stroke();
  }

  // Subtle glow effect at apex
  if (drawProgress > 0.8) {
    const glowAlpha = (drawProgress - 0.8) * 2;
    ctx.beginPath();
    ctx.arc(0, -aHeight / 2, 8, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${glowAlpha * 0.5})`;
    ctx.fill();
  }

  ctx.restore();
}

for (let i = 0; i < FRAME_COUNT; i++) {
  drawFrame(i);
  encoder.addFrame(ctx);
}

encoder.finish();

const buffer = encoder.out.getData();
fs.writeFileSync(outputPath, buffer);

const sizeKB = Math.round(buffer.length / 1024);
console.log(`Generated: ${outputPath}`);
console.log(`Size: ${sizeKB}KB`);
console.log(`Frames: ${FRAME_COUNT}`);
console.log(`Delay: ${DELAY}ms (${1000 / DELAY} FPS)`);
console.log(`Dimensions: ${WIDTH}x${HEIGHT}`);
