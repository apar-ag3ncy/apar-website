'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// ═══════════════════════════════════════════════════════════════════════════════
// CONFIG
// ═══════════════════════════════════════════════════════════════════════════════

const N = 120;
const WIDTH = 38; // Uniform thick ribbon

// Gradient stops — rich warm orange spectrum
const GRAD_STOPS: [number, string][] = [
  [0, '#B84A1A'],
  [0.15, '#D4551E'],
  [0.35, '#FF6B35'],
  [0.55, '#FF8E5C'],
  [0.75, '#FF6B35'],
  [0.9, '#D4551E'],
  [1, '#B84A1A'],
];

// ═══════════════════════════════════════════════════════════════════════════════
// BEZIER MATH
// ═══════════════════════════════════════════════════════════════════════════════

function bez(t: number, a: number, b: number, c: number, d: number): number {
  const mt = 1 - t;
  return mt * mt * mt * a + 3 * mt * mt * t * b + 3 * mt * t * t * c + t * t * t * d;
}

// Path: top-right → center → small loop → ends bottom center-right
function generatePath(w: number, h: number): [number, number][] {
  const segs = [
    // 1. Start top-right, travel diagonally toward center
    { x: [w * 0.95, w * 0.78, w * 0.62, w * 0.5], y: [h * 0.05, h * 0.15, h * 0.28, h * 0.4] },
    // 2. Arrive at center, begin curving into a loop (clockwise)
    { x: [w * 0.5, w * 0.38, w * 0.35, w * 0.42], y: [h * 0.4, h * 0.5, h * 0.6, h * 0.65] },
    // 3. Complete the small loop — swings right and back up slightly
    { x: [w * 0.42, w * 0.55, w * 0.62, w * 0.58], y: [h * 0.65, h * 0.7, h * 0.62, h * 0.55] },
    // 4. Exit loop, flow down to bottom center-right
    { x: [w * 0.58, w * 0.55, w * 0.6, w * 0.62], y: [h * 0.55, h * 0.65, h * 0.78, h * 0.88] },
  ];

  const pts: [number, number][] = [];
  const perSeg = Math.floor(N / segs.length);

  for (let s = 0; s < segs.length; s++) {
    const count = s === segs.length - 1 ? N - pts.length : perSeg;
    const { x, y } = segs[s];
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      pts.push([bez(t, x[0], x[1], x[2], x[3]), bez(t, y[0], y[1], y[2], y[3])]);
    }
  }
  return pts;
}

// ═══════════════════════════════════════════════════════════════════════════════
// COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════

interface Props {
  className?: string;
  triggerRef: React.RefObject<HTMLDivElement | null>;
}

export default function ElasticRibbon({ className, triggerRef }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<[number, number][]>([]);
  const raf = useRef(0);
  const size = useRef({ w: 0, h: 0 });
  const progress = useRef(0);

  useEffect(() => {
    const cvs = canvasRef.current;
    const wrap = wrapRef.current;
    const trigger = triggerRef.current;
    if (!cvs || !wrap || !trigger) return;

    const ctx = cvs.getContext('2d')!;
    const dpr = Math.min(window.devicePixelRatio, 2);

    function resize() {
      const r = wrap!.getBoundingClientRect();
      size.current = { w: r.width, h: r.height };
      cvs!.width = r.width * dpr;
      cvs!.height = r.height * dpr;
      cvs!.style.width = `${r.width}px`;
      cvs!.style.height = `${r.height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pathRef.current = generatePath(r.width, r.height);
    }

    resize();
    window.addEventListener('resize', resize);

    // ScrollTrigger — drives how much of the path is drawn (right→left)
    const st = ScrollTrigger.create({
      trigger,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => { progress.current = self.progress; },
    });

    // ── RENDER — static path, no physics, just progressive reveal ──
    function render() {
      const { w, h } = size.current;
      const pts = pathRef.current;
      ctx.clearRect(0, 0, w, h);

      if (pts.length < 4 || progress.current < 0.003) {
        raf.current = requestAnimationFrame(render);
        return;
      }

      // How many points to draw (reveals right→left as user scrolls)
      const drawCount = Math.max(4, Math.floor(progress.current * pts.length));
      const active = pts.slice(0, drawCount);

      // Build top and bottom edges at uniform width
      const topE: [number, number][] = [];
      const botE: [number, number][] = [];
      const halfW = WIDTH * 0.5;

      for (let i = 0; i < active.length; i++) {
        const [px, py] = active[i];

        // Normal direction from tangent
        let tx: number, ty: number;
        if (i === 0) { tx = active[1][0] - px; ty = active[1][1] - py; }
        else if (i === active.length - 1) { tx = px - active[i - 1][0]; ty = py - active[i - 1][1]; }
        else { tx = active[i + 1][0] - active[i - 1][0]; ty = active[i + 1][1] - active[i - 1][1]; }
        const len = Math.sqrt(tx * tx + ty * ty) || 1;
        const nx = -ty / len, ny = tx / len;

        topE.push([px + nx * halfW, py + ny * halfW]);
        botE.push([px - nx * halfW, py - ny * halfW]);
      }

      // ── Draw filled ribbon shape ──
      ctx.beginPath();

      // Top edge (forward)
      ctx.moveTo(topE[0][0], topE[0][1]);
      for (let i = 0; i < topE.length - 1; i++) {
        const mx = (topE[i][0] + topE[i + 1][0]) * 0.5;
        const my = (topE[i][1] + topE[i + 1][1]) * 0.5;
        ctx.quadraticCurveTo(topE[i][0], topE[i][1], mx, my);
      }
      const lt = topE[topE.length - 1];
      ctx.lineTo(lt[0], lt[1]);

      // Rounded end cap
      const lb = botE[botE.length - 1];
      ctx.arc(
        (lt[0] + lb[0]) * 0.5, (lt[1] + lb[1]) * 0.5,
        halfW, Math.atan2(lt[1] - lb[1], lt[0] - lb[0]),
        Math.atan2(lb[1] - lt[1], lb[0] - lt[0]),
        false,
      );

      // Bottom edge (backward)
      for (let i = botE.length - 1; i > 0; i--) {
        const mx = (botE[i][0] + botE[i - 1][0]) * 0.5;
        const my = (botE[i][1] + botE[i - 1][1]) * 0.5;
        ctx.quadraticCurveTo(botE[i][0], botE[i][1], mx, my);
      }
      ctx.lineTo(botE[0][0], botE[0][1]);

      // Rounded start cap
      const ft = topE[0];
      const fb = botE[0];
      ctx.arc(
        (ft[0] + fb[0]) * 0.5, (ft[1] + fb[1]) * 0.5,
        halfW, Math.atan2(fb[1] - ft[1], fb[0] - ft[0]),
        Math.atan2(ft[1] - fb[1], ft[0] - fb[0]),
        false,
      );

      ctx.closePath();

      // Gradient along the ribbon path
      const grad = ctx.createLinearGradient(
        active[0][0], active[0][1],
        active[active.length - 1][0], active[active.length - 1][1],
      );
      for (const [stop, color] of GRAD_STOPS) {
        grad.addColorStop(stop, color);
      }
      ctx.fillStyle = grad;
      ctx.fill();

      // Subtle inner highlight for depth
      ctx.beginPath();
      ctx.moveTo(active[0][0], active[0][1] - 2);
      for (let i = 1; i < active.length - 1; i++) {
        const mx = (active[i][0] + active[i + 1][0]) * 0.5;
        const my = (active[i][1] + active[i + 1][1]) * 0.5 - 3;
        ctx.quadraticCurveTo(active[i][0], active[i][1] - 2, mx, my);
      }
      ctx.strokeStyle = 'rgba(255, 200, 160, 0.25)';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Subtle bottom shadow edge
      ctx.beginPath();
      ctx.moveTo(active[0][0], active[0][1] + 3);
      for (let i = 1; i < active.length - 1; i++) {
        const mx = (active[i][0] + active[i + 1][0]) * 0.5;
        const my = (active[i][1] + active[i + 1][1]) * 0.5 + 4;
        ctx.quadraticCurveTo(active[i][0], active[i][1] + 3, mx, my);
      }
      ctx.strokeStyle = 'rgba(120, 40, 0, 0.15)';
      ctx.lineWidth = 3;
      ctx.stroke();

      raf.current = requestAnimationFrame(render);
    }

    raf.current = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf.current);
      st.kill();
      window.removeEventListener('resize', resize);
    };
  }, [triggerRef]);

  return (
    <div ref={wrapRef} className={className} style={{ position: 'absolute', inset: 0 }}>
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" aria-hidden="true" />
    </div>
  );
}
