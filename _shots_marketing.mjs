// Capture REAL product screenshots for the landing feature showcase.
// Output: apps/web/public/screens/*.webp (q80, viewport-clipped, no fullPage).
// Usage: node _shots_marketing.mjs   (dev server on :3000, seeded agent-a)
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import sharp from "sharp";

const BASE = "http://localhost:3000";
const OUT = "apps/web/public/screens";
const PROP_ID = "1e6ab574-7262-4f64-ae42-0560336d5e7b";
const PROP_SLUG = "deniz-manzarali-3-1-kadikoy";
mkdirSync(OUT, { recursive: true });

async function toWebp(png, out, width) {
  await sharp(png).resize({ width }).webp({ quality: 80 }).toFile(`${OUT}/${out}`);
  console.log("wrote", out);
}

const browser = await chromium.launch();

// --- Panel shots (logged in), browser-style 1280x800 @2x -------------------
const panel = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  deviceScaleFactor: 2,
});
const p = await panel.newPage();
await p.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await p.fill("#email", "agent-a@test.emlak");
await p.fill("#password", "test12345");
await p.click('button[type="submit"]');
await p.waitForURL("**/dashboard", { timeout: 20000 });

for (const [path, name] of [
  ["/dashboard", "dashboard.webp"],
  ["/leads", "leads.webp"],
  ["/analytics", "analytics.webp"],
]) {
  await p.goto(BASE + path, { waitUntil: "networkidle" });
  await p.waitForTimeout(1800);
  const png = await p.screenshot();
  await toWebp(png, name, 1280);
}
await panel.close();

// --- Public browser shot: listing page ------------------------------------
const pub = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  deviceScaleFactor: 2,
});
const q = await pub.newPage();
await q.goto(`${BASE}/p/${PROP_SLUG}`, { waitUntil: "networkidle" });
await q.waitForTimeout(1500);
await toWebp(await q.screenshot(), "listing.webp", 1280);
await pub.close();

// --- Phone shots (390x780): capture guide (logged in) + agent microsite ----
const phone = await browser.newContext({
  viewport: { width: 390, height: 780 },
  deviceScaleFactor: 2,
});
const m = await phone.newPage();
await m.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await m.fill("#email", "agent-a@test.emlak");
await m.fill("#password", "test12345");
await m.click('button[type="submit"]');
await m.waitForURL("**/dashboard", { timeout: 20000 });

await m.goto(`${BASE}/capture/${PROP_ID}`, { waitUntil: "networkidle" });
await m.waitForTimeout(1500);
await toWebp(await m.screenshot(), "capture.webp", 390 * 2);

await m.goto(`${BASE}/a/agent-a`, { waitUntil: "networkidle" });
await m.waitForTimeout(1500);
await toWebp(await m.screenshot(), "agent.webp", 390 * 2);
await phone.close();

// --- Share card: the real OG image ----------------------------------------
const res = await fetch(`${BASE}/api/og/listing/${PROP_SLUG}`);
if (res.ok) {
  const buf = Buffer.from(await res.arrayBuffer());
  await sharp(buf).webp({ quality: 82 }).toFile(`${OUT}/share-card.webp`);
  console.log("wrote share-card.webp");
} else {
  console.log("share card fetch failed:", res.status);
}

await browser.close();
console.log("DONE →", OUT);
