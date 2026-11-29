/**
 * Language switcher and French draft checks on the development preview.
 * Usage: BASE_URL=http://localhost:PORT node tests/i18n-switcher.browser.mjs
 * Screenshots go to generated-artifacts/i18n/ at the workspace root.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { launchBrowser } from "../../esoko-website/tests/browser.mjs";

const BASE = (process.env.BASE_URL ?? "http://localhost:22619") + "/esoko-next";
const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../generated-artifacts/i18n");
fs.mkdirSync(OUT, { recursive: true });
const extracted = JSON.parse(fs.readFileSync(new URL("../translations/extracted.json", import.meta.url), "utf8"));
const fr = JSON.parse(fs.readFileSync(new URL("../src/i18n/messages/fr.json", import.meta.url), "utf8"));
const FR_PAGES = ["/", "/company/", "/products-services/", "/sectors/", "/sectors/agriculture/", "/solutions/insyt/", "/solutions/marketplace/", "/solutions/deployments/", "/solutions/ai-hub/", "/pricing/", "/demo/", "/careers/", "/resources/"];

const browser = await launchBrowser();
const errors = [];
try {
  for (const width of [360, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce", locale: "fr-FR" });
    const page = await context.newPage();
    page.on("pageerror", e => errors.push(`${width}: ${e.message}`));
    page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errors.push(`${width}: ${m.text()}`); });

    await page.goto(`${BASE}/company/`, { waitUntil: "networkidle" });
    assert.equal(await page.getAttribute("html", "lang"), "en");
    // Browser language suggests French without redirecting.
    const suggestion = page.getByTestId("language-suggestion");
    await suggestion.waitFor();
    assert.match(page.url(), /\/esoko-next\/company\/$/);
    await page.screenshot({ path: path.join(OUT, `suggestion-${width}.png`) });
    await suggestion.getByRole("button").click();
    await suggestion.waitFor({ state: "detached" });

    const id = width < 1280 ? "mobile" : "desktop";
    const trigger = page.getByTestId(`language-switcher-${id}`);
    const box = await trigger.boundingBox();
    assert.ok(box && box.height >= 44 && box.width >= 44, `trigger is at least 44px (${box?.width}x${box?.height})`);
    // Keyboard: focus, open with Enter, options are reachable, Escape closes.
    await trigger.focus();
    await page.keyboard.press("Enter");
    const menu = page.locator(`#site-language-menu-${id}`);
    const option = menu.getByTestId("language-option-fr");
    await option.waitFor();
    assert.equal(await trigger.getAttribute("aria-expanded"), "true");
    assert.match(await option.innerText(), /Français\s*Draft/);
    const optionBox = await option.boundingBox();
    assert.ok(optionBox.height >= 44, "options are at least 44px tall");
    await page.screenshot({ path: path.join(OUT, `switcher-open-${width}.png`) });
    await page.keyboard.press("Escape");
    await option.waitFor({ state: "detached" });
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute("data-testid")), `language-switcher-${id}`);

    // Switching keeps the page and anchor, then remembers the choice.
    await page.goto(`${BASE}/company/#team`, { waitUntil: "networkidle" });
    await trigger.click();
    await Promise.all([page.waitForURL(/\/esoko-next\/fr\/company\/#team$/), option.click()]);
    assert.equal(await page.getAttribute("html", "lang"), "fr");
    await page.goto(`${BASE}/pricing/`, { waitUntil: "networkidle" });
    assert.match(page.url(), /\/esoko-next\/fr\/pricing\/$/, "remembered choice applies to English URLs");
    await page.goto(`${BASE}/fr/`, { waitUntil: "networkidle" });
    await page.screenshot({ path: path.join(OUT, `fr-home-${width}.png`) });
    // Back to English through the switcher.
    await trigger.click();
    await Promise.all([page.waitForURL(/\/esoko-next\/$/), menu.getByTestId("language-option-en").click()]);
    await page.waitForLoadState("networkidle");
    const lang = await page.getAttribute("html", "lang");
    assert.equal(lang, "en");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.ok(overflow <= 0, `no horizontal scroll at ${width}px (${overflow})`);
    await page.screenshot({ path: path.join(OUT, `en-home-${width}.png`) });
    await context.close();
  }

  // Translation coverage: report English that is still visible on French pages.
  const english = new Set([extracted.siteWide.strings, ...Object.values(extracted.pages).map(p => p.strings)].flat());
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  for (const route of FR_PAGES) {
    await page.goto(`${BASE}/fr${route}`, { waitUntil: "networkidle" });
    const segments = await page.evaluate(() => {
      const out = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const el = walker.currentNode.parentElement;
        if (!el || el.closest("script,style,[translate=no]")) continue;
        const t = walker.currentNode.textContent.trim().replace(/\s+/g, " ");
        if (t) out.push(t);
      }
      return out;
    });
    const missed = [...new Set(segments.filter(s => english.has(s) && fr[s]))];
    console.log(`fr${route}: ${segments.length} text segments; ${missed.length} catalogued but not translated${missed.length ? `: ${missed.slice(0, 5).join(" | ")}` : ""}`);
  }
  await context.close();
} finally {
  await browser.close();
}
assert.deepEqual(errors, [], "no page or console errors");
console.log("Language switcher checks passed at 360px and 1440px");
