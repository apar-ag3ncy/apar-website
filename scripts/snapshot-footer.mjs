/**
 * scripts/snapshot-footer.mjs
 *
 * Snapshot the Apar footer region at 1440×900 for visual review.
 * Captures three frames: pre-footer, footer top, footer bottom.
 */

import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const OUT = "/tmp/apar-footer-compare";

async function main() {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
    reducedMotion: "no-preference",
  });
  const page = await ctx.newPage();

  await page.goto("http://localhost:3000/", { waitUntil: "domcontentloaded", timeout: 60_000 });
  try { await page.waitForLoadState("networkidle", { timeout: 15_000 }); } catch {}
  await page.waitForTimeout(1500);

  // Scroll down gradually so reveals trigger
  await page.evaluate(async () => {
    const total = document.documentElement.scrollHeight;
    const step = Math.max(200, Math.floor(window.innerHeight * 0.6));
    for (let y = 0; y < total; y += step) {
      window.scrollTo({ top: y, behavior: "instant" });
      await new Promise((r) => setTimeout(r, 180));
    }
  });
  await page.waitForTimeout(800);

  const total = await page.evaluate(() => document.documentElement.scrollHeight);

  // Bottom: -900 from total (catches end of CTA into start of footer)
  await page.evaluate((h) => window.scrollTo({ top: h - 1800, behavior: "instant" }), total);
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/apar-bottom-v2.png`, fullPage: false });

  // Footer mid
  await page.evaluate((h) => window.scrollTo({ top: h - 1200, behavior: "instant" }), total);
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/apar-footer-mid-v2.png`, fullPage: false });

  // Very bottom
  await page.evaluate((h) => window.scrollTo({ top: h, behavior: "instant" }), total);
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/apar-footer-v2.png`, fullPage: false });

  console.log(`Done. scrollHeight=${total}, saved 3 screenshots to ${OUT}/`);
  await browser.close();
}

main().catch((e) => { console.error(e); process.exit(1); });
