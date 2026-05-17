/**
 * scripts/verify-scroll-lines.mjs
 *
 * Capture the ribbon at multiple scroll positions across the full span so we
 * can see it (a) appear, (b) weave through the headline section, (c) overlay
 * the next section (ProjectsPreview), and (d) exit off-screen top-right.
 *
 * The ribbon is now a position:fixed overlay portaled to body, so we look
 * for it at `body > div[aria-hidden]` (the last sibling) rather than inside
 * #scroll-lines.
 */

import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const OUT = "/tmp/apar-footer-compare";
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 2,
  reducedMotion: "no-preference",
});
const page = await ctx.newPage();

page.on("console", (msg) => {
  if (msg.type() === "error") console.log("[console.error]", msg.text());
});

await page.goto("http://localhost:3000/", { waitUntil: "domcontentloaded", timeout: 60_000 });
try { await page.waitForLoadState("networkidle", { timeout: 15_000 }); } catch {}
await page.waitForTimeout(2000);

const sectionInfo = await page.evaluate(() => {
  const el = document.querySelector("#scroll-lines");
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { top: r.top + window.scrollY, height: r.height };
});
console.log("section:", sectionInfo);
if (!sectionInfo) { console.error("No #scroll-lines"); await browser.close(); process.exit(1); }

const VIEWPORT_H = 900;
const SPAN_PX = 3.2 * VIEWPORT_H; // matches spanMultiplier default

await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), sectionInfo.top - 4);
await page.waitForTimeout(1200);
await page.mouse.move(720, 450);

async function snapAt(label, targetExtra) {
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), sectionInfo.top + targetExtra);
  await page.waitForTimeout(900);

  const dbg = await page.evaluate(() => {
    // Find the portal overlay: last fixed-position div with aria-hidden under <body>
    const overlay = Array.from(document.querySelectorAll("body > div[aria-hidden]"))
      .find((el) => getComputedStyle(el).position === "fixed");
    const opacity = overlay ? getComputedStyle(overlay).opacity : null;
    const path = overlay?.querySelector("svg path:last-of-type");
    const d = path?.getAttribute("d") ?? null;
    // Which top-level child of <main> is currently mostly in viewport?
    const main = document.querySelector("main");
    const inView = [];
    if (main) {
      const cs = main.children;
      const vh = window.innerHeight;
      for (let i = 0; i < cs.length; i++) {
        const r = cs[i].getBoundingClientRect();
        const overlap = Math.max(0, Math.min(vh, r.bottom) - Math.max(0, r.top));
        if (overlap > 200) inView.push({ tag: cs[i].tagName.toLowerCase(), id: cs[i].id || "", overlap });
      }
    }
    return { opacity, d: d?.slice(0, 80) + "…", scrollY: window.scrollY, inView };
  });
  console.log(`[${label}] scrollY=${dbg.scrollY} overlay-opacity=${dbg.opacity}`);
  console.log(`          inView=${JSON.stringify(dbg.inView)}`);
  console.log(`          d=${dbg.d}`);

  await page.screenshot({ path: `${OUT}/scroll-lines-${label}.png`, fullPage: false });
}

await snapAt("00pct", 0);
await snapAt("20pct", SPAN_PX * 0.2);
await snapAt("40pct", SPAN_PX * 0.4);
await snapAt("60pct", SPAN_PX * 0.6);
await snapAt("80pct", SPAN_PX * 0.8);
await snapAt("100pct", SPAN_PX * 1.0);

await browser.close();
console.log("Done.");
