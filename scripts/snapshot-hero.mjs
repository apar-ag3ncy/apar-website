/**
 * Capture Apar hero at 1440×900 for review.
 */
import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 2,
  reducedMotion: "no-preference",
});
const page = await ctx.newPage();

page.on("console", (msg) => {
  if (msg.type() === "error") console.log("[err]", msg.text());
});

await page.goto("http://localhost:3000/", { waitUntil: "domcontentloaded", timeout: 60_000 });
try { await page.waitForLoadState("networkidle", { timeout: 15_000 }); } catch {}
await page.waitForTimeout(2500); // let WordReveal play out

await page.screenshot({ path: "/tmp/apar-footer-compare/apar-hero-v3.png", fullPage: false });
console.log("Saved /tmp/apar-footer-compare/apar-hero-v3.png");

await browser.close();
