/**
 * Snapshot just the top of the footer block so we can see the chrome row
 * (tiny "apar." + "Let's talk" pill) and the headline framed by "+" markers.
 */
import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 2,
});
const page = await ctx.newPage();
await page.goto("http://localhost:3000/", { waitUntil: "domcontentloaded", timeout: 60_000 });
try { await page.waitForLoadState("networkidle", { timeout: 15_000 }); } catch {}
await page.waitForTimeout(1500);

// Scroll to the start of the footer
const footerTop = await page.evaluate(() => {
  const f = document.querySelector("footer");
  if (!f) return null;
  return f.getBoundingClientRect().top + window.scrollY;
});
console.log("footerTop:", footerTop);
await page.evaluate((y) => window.scrollTo({ top: y - 40, behavior: "instant" }), footerTop ?? 0);
await page.waitForTimeout(1000);

// Capture errors/warnings from console
const messages = [];
page.on("console", (msg) => messages.push(`[${msg.type()}] ${msg.text()}`));
await page.waitForTimeout(500);

await page.screenshot({ path: "/tmp/apar-footer-compare/apar-footer-top-v2.png", fullPage: false });
console.log("Console messages:", messages.slice(0, 20).join("\n"));
await browser.close();
