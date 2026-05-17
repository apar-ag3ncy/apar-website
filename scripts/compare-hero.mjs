/**
 * scripts/compare-hero.mjs
 *
 * Capture lusion.co's actual hero (after its 3D loader settles) and Apar's
 * hero side-by-side at the same viewport. Lusion needs wheel-scrolling to
 * get past the loading scene; once their canvas snaps to the headline
 * frame, we snapshot it.
 */
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const OUT = "/tmp/apar-footer-compare";
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch({ headless: true });
const VIEWPORT = { width: 1440, height: 900 };

async function captureLusion() {
  const ctx = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 2,
  });
  const page = await ctx.newPage();
  await page.goto("https://lusion.co/", { waitUntil: "domcontentloaded", timeout: 60_000 });
  try { await page.waitForLoadState("networkidle", { timeout: 15_000 }); } catch {}
  await page.waitForTimeout(4500);
  // Park mouse so wheel events register on canvas
  await page.mouse.move(720, 450);
  // Scroll into the "Bold Ideas" headline scene (~5–6 wheel ticks)
  for (let i = 0; i < 5; i++) {
    await page.mouse.wheel(0, 800);
    await page.waitForTimeout(900);
  }
  await page.screenshot({ path: `${OUT}/lusion-hero-ref.png` });
  await ctx.close();
}

async function captureApar() {
  const ctx = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 2,
    reducedMotion: "no-preference",
  });
  const page = await ctx.newPage();
  await page.goto("http://localhost:3000/", { waitUntil: "domcontentloaded", timeout: 60_000 });
  try { await page.waitForLoadState("networkidle", { timeout: 15_000 }); } catch {}
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${OUT}/apar-hero-ref.png` });
  await ctx.close();
}

await Promise.all([captureLusion(), captureApar()]);
await browser.close();
console.log("Saved lusion-hero-ref.png and apar-hero-ref.png");
