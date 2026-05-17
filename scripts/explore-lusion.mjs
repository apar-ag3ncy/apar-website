/**
 * scripts/explore-lusion.mjs
 *
 * lusion.co is a fully canvas-driven WebGL experience — document scrollHeight
 * never grows. We use wheel events to advance their internal scene and
 * snapshot it at intervals. Also probes their internal route map.
 *
 * Reference-only: screenshots inform our original implementation choices.
 */

import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const OUT = "/tmp/apar-footer-compare";
const VIEWPORT = { width: 1440, height: 900 };

async function main() {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 2,
    userAgent:
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36",
  });
  const page = await ctx.newPage();

  await page.goto("https://lusion.co/", { waitUntil: "domcontentloaded", timeout: 60_000 });
  try { await page.waitForLoadState("networkidle", { timeout: 15_000 }); } catch {}
  await page.waitForTimeout(4000);

  // Read internal nav/route hints
  const nav = await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll("a"))
      .map((a) => ({ href: a.href, text: (a.textContent || "").trim().slice(0, 40) }))
      .filter((l) => l.href && !l.href.startsWith("javascript"));
    return links.slice(0, 30);
  });
  console.log("Links found on lusion.co home:", JSON.stringify(nav, null, 2));

  // Wheel-scroll the scene in increments. Capture along the way.
  await page.screenshot({ path: `${OUT}/lusion-scene-00.png` });
  for (let i = 1; i <= 12; i++) {
    await page.mouse.wheel(0, 1200);
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${OUT}/lusion-scene-${String(i).padStart(2, "0")}.png` });
  }

  // Probe likely subroutes
  for (const path of ["/contact", "/about", "/work", "/studio", "/footer"]) {
    try {
      const url = `https://lusion.co${path}`;
      const resp = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30_000 });
      const status = resp?.status();
      console.log(`Probed ${path}: ${status}`);
      if (status && status < 400) {
        try { await page.waitForLoadState("networkidle", { timeout: 10_000 }); } catch {}
        await page.waitForTimeout(2000);
        await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
        await page.waitForTimeout(1000);
        await page.screenshot({ path: `${OUT}/lusion${path.replace(/\//g, "-")}.png`, fullPage: true });
      }
    } catch (e) {
      console.log(`Probe ${path} failed: ${e.message}`);
    }
  }

  await browser.close();
}

main().catch((e) => { console.error(e); process.exit(1); });
