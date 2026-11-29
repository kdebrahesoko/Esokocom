/**
 * Weather page and homepage weather preview, against live upstream data.
 * Usage: BASE_URL=http://localhost:PORT node tests/weather.browser.mjs
 * Screenshots go to generated-artifacts/weather/ at the workspace root.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { launchBrowser } from "../../esoko-website/tests/browser.mjs";

const BASE = (process.env.BASE_URL ?? "http://localhost:22619") + "/esoko-next";
const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../generated-artifacts/weather");
fs.mkdirSync(OUT, { recursive: true });

const browser = await launchBrowser();
const errors = [];
const noOverflow = page => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const minTarget = locator => locator.evaluateAll(nodes => Math.min(...nodes.map(n => n.getBoundingClientRect().height)));

try {
  for (const width of [360, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    page.on("pageerror", e => errors.push(`${width}: ${e.message}`));
    page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errors.push(`${width}: ${m.text()}`); });

    await page.goto(`${BASE}/weather/`, { waitUntil: "networkidle" });
    assert.equal(await page.locator("h1").textContent(), "Weather for your farming area");
    await page.locator(".weather-current-temp").waitFor({ timeout: 30000 });
    assert.match(await page.locator(".weather-current-place strong").textContent(), /^Tamale$/);
    assert.equal(await page.locator("#weather-forecast-title + p, #weather-forecast-title").count() > 0, true);
    assert.equal(await page.locator('figure[aria-labelledby="weather-forecast-title"] tbody tr').count(), 7);
    assert.ok(await page.locator('figure[aria-labelledby="weather-history-title"] tbody tr').count() >= 5);
    assert.match(await page.locator('article[aria-labelledby="weather-alerts"]').textContent(), /No active warnings from GMet|In force until|couldn.t reach/);
    assert.ok(await noOverflow(page), `no horizontal overflow at ${width}`);
    assert.ok(await minTarget(page.locator(".weather-select select, .weather-search input, .weather-search button")) >= 44, "picker targets >= 44px");
    await page.screenshot({ path: `${OUT}/weather-${width}.png`, fullPage: width === 1440 });

    // Preset choice is remembered across reloads.
    await page.selectOption(".weather-select select", { label: "Kumasi, Ashanti Region" });
    await page.locator(".weather-current-place strong", { hasText: "Kumasi" }).waitFor({ timeout: 30000 });
    await page.reload({ waitUntil: "networkidle" });
    await page.locator(".weather-current-place strong", { hasText: "Kumasi" }).waitFor({ timeout: 30000 });

    // Town search (submitted, keyboard).
    await page.fill(".weather-search input", "Yendi");
    await page.keyboard.press("Enter");
    const result = page.locator(".weather-results button").first();
    await result.waitFor({ timeout: 20000 });
    assert.ok(await minTarget(page.locator(".weather-results button")) >= 44, "search results >= 44px");
    await result.focus();
    await page.keyboard.press("Enter");
    await page.locator(".weather-current-place strong", { hasText: "Yendi" }).waitFor({ timeout: 30000 });

    // Homepage preview shows the same remembered place and links to the page.
    await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
    const preview = page.locator("section.weather-preview");
    await preview.scrollIntoViewIfNeeded();
    await preview.locator(".weather-current-place strong", { hasText: "Yendi" }).waitFor({ timeout: 30000 });
    assert.equal(await preview.locator(".weather-preview-days li").count(), 3);
    const link = preview.locator("a.weather-preview-link");
    assert.match(await link.getAttribute("href"), /\/esoko-next\/weather\/?$/);
    assert.ok((await link.boundingBox()).height >= 44);
    assert.ok(await noOverflow(page), `homepage: no horizontal overflow at ${width}`);
    await preview.screenshot({ path: `${OUT}/home-preview-${width}.png` });

    // Navbar Resources menu lists the page (desktop menu, mobile drawer).
    if (width === 1440) {
      await page.locator("button", { hasText: "Resources" }).first().click();
      assert.ok(await page.locator('#site-menu-resources a[href$="/weather/"], #site-menu-resources a[href$="/weather"]').count() === 1);
    }
    await context.close();
  }
  assert.deepEqual(errors, [], `console errors:\n${errors.join("\n")}`);
  console.log("weather browser checks passed");
} finally {
  await browser.close();
}
