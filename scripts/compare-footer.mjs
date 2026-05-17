/**
 * scripts/compare-footer.mjs
 *
 * Visit localhost:3000 (Apar) and lusion.co, capture screenshots of the
 * pre-footer + footer regions for side-by-side comparison.
 *
 * Lusion.co screenshots are for design-reference purposes only — used to
 * inform original implementation choices on Apar, not to copy assets.
 *
 * Usage: node scripts/compare-footer.mjs
 */

import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const OUT = "/tmp/apar-footer-compare";
const VIEWPORT = { width: 1440, height: 900 };

const TARGETS = [
  { name: "apar", url: "http://localhost:3000/", wait: 1200 },
  { name: "lusion", url: "https://lusion.co/", wait: 3500 },
];

async function smoothScrollToBottom(page) {
  await page.evaluate(async () => {
    const total = document.documentElement.scrollHeight;
    const step = Math.max(200, Math.floor(window.innerHeight * 0.6));
    for (let y = 0; y < total; y += step) {
      window.scrollTo({ top: y, behavior: "instant" });
      await new Promise((r) => setTimeout(r, 180));
    }
    window.scrollTo({ top: total, behavior: "instant" });
    await new Promise((r) => setTimeout(r, 600));
  });
}

async function capture(browser, { name, url, wait }) {
  const ctx = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 2,
    reducedMotion: "no-preference",
    userAgent:
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36",
  });
  const page = await ctx.newPage();
  console.log(`[${name}] goto ${url}`);
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60_000 });
  // Allow JS-heavy sites a moment to settle.
  try {
    await page.waitForLoadState("networkidle", { timeout: 15_000 });
  } catch {
    console.log(`[${name}] networkidle timed out — continuing`);
  }
  await page.waitForTimeout(wait);
  await smoothScrollToBottom(page);
  await page.waitForTimeout(800);

  const totalHeight = await page.evaluate(
    () => document.documentElement.scrollHeight,
  );
  const bottomY = Math.max(0, totalHeight - 1800);

  // 1) Snap to a band ~1800px tall at the bottom (pre-footer + footer)
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), bottomY);
  await page.waitForTimeout(500);
  await page.screenshot({
    path: `${OUT}/${name}-bottom.png`,
    fullPage: false,
  });

  // 2) Snap to the very bottom (footer only)
  await page.evaluate(
    (h) => window.scrollTo({ top: h, behavior: "instant" }),
    totalHeight,
  );
  await page.waitForTimeout(500);
  await page.screenshot({
    path: `${OUT}/${name}-footer.png`,
    fullPage: false,
  });

  // 3) Full page (small, for context)
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(400);
  await page.screenshot({
    path: `${OUT}/${name}-full.png`,
    fullPage: true,
  });

  console.log(`[${name}] saved 3 screenshots, scrollHeight=${totalHeight}`);
  await ctx.close();
}

const main = async () => {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  try {
    for (const t of TARGETS) {
      try {
        await capture(browser, t);
      } catch (err) {
        console.error(`[${t.name}] failed:`, err.message);
      }
    }
  } finally {
    await browser.close();
  }
  console.log(`\nDone. Screenshots in ${OUT}/`);
};

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
