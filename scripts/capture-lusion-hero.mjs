/**
 * scripts/capture-lusion-hero.mjs
 *
 * Capture lusion.co hero at 1440×900 for structural reference only.
 * We need to know: chrome bar layout, headline placement, decorative
 * elements, CTA position, scroll hint placement. NOT for asset reuse.
 */
import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 2,
});
const page = await ctx.newPage();

await page.goto("https://lusion.co/", { waitUntil: "domcontentloaded", timeout: 60_000 });
try { await page.waitForLoadState("networkidle", { timeout: 15_000 }); } catch {}
await page.waitForTimeout(4000);

// Capture initial hero (canvas loading scene)
await page.screenshot({ path: "/tmp/apar-footer-compare/lusion-hero-initial.png" });

// Scroll through their canvas-scene with wheel to get past the loader to the actual hero with text
for (let i = 0; i < 8; i++) {
  await page.mouse.wheel(0, 700);
  await page.waitForTimeout(800);
}
await page.screenshot({ path: "/tmp/apar-footer-compare/lusion-hero-after-scroll.png" });

await browser.close();
console.log("Done.");
