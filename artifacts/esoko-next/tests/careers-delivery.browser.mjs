/**
 * Read-only live integration check. The delivery API is read from Node using
 * the server secret, never injected into the browser. Existing Express API
 * requests are mocked, and external application navigation is intercepted.
 */
import assert from "node:assert/strict";
import { launchBrowser } from "../../esoko-website/tests/browser.mjs";

const origin = process.env.REPLIT_DEV_DOMAIN
  ? `https://${process.env.REPLIT_DEV_DOMAIN}` : "http://localhost:80";
const base = `${origin}/esoko-next/careers/`;
const endpoint = process.env.ESOKO_WEBSITE_DELIVERY_API_URL ??
  "https://qa-content-api.esoko.com/api/v1/delivery/esoko-website/master/entries";
if (!process.env.ESOKO_WEBSITE_DELIVERY_KEY) throw Error("The server-side website delivery secret is required.");
const response = await fetch(`${endpoint}?content_type=careers&order=-publishedAt&limit=10&skip=0`, {
  headers: { "x-delivery-key": process.env.ESOKO_WEBSITE_DELIVERY_KEY },
  redirect: "error", signal: AbortSignal.timeout(15000),
});
assert.equal(response.status, 200);
const data = await response.json();
const live = data.items?.[0];
assert.ok(live?.sys?.slug, "A published QA vacancy is needed for this read-only live check.");
const field = name => {
  const value = live.fields[name];
  return (value && typeof value === "object" ? value["en-US"] : value) ?? "";
};
const detailUrl = `${base}${encodeURIComponent(live.sys.slug)}/`;
const applyUrl = field("apply-url") ? new URL(field("apply-url")).href : null;
const expired = Boolean(field("closing-date")) && Date.parse(`${field("closing-date")}T23:59:59.999Z`) < Date.now();
const browser = await launchBrowser();
try {
  for (const width of [360, 768, 1024, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 1000 }, reducedMotion: "reduce" });
    const mutations = [], errors = [];
    await context.route("**/*", route => {
      if (!["GET", "HEAD", "OPTIONS"].includes(route.request().method())) {
        mutations.push(route.request().method()); return route.abort();
      }
      if (new URL(route.request().url()).pathname.startsWith("/api/")) {
        return route.fulfill({ status: 200, contentType: "application/json", body: "[]" });
      }
      return route.continue();
    });
    if (applyUrl) await context.route(applyUrl, route => route.fulfill({
      status: 200, contentType: "text/html", body: "<!doctype html><title>Intercepted application destination</title>",
    }));
    const page = await context.newPage();
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
    const listing = await page.goto(base, { waitUntil: "networkidle" });
    assert.equal(listing.status(), 200);
    const listingHtml = await listing.text();
    assert.match(listingHtml, /name="robots" content="noindex, nofollow"/);
    assert.doesNotMatch(listingHtml, /ESOKO_WEBSITE_DELIVERY_KEY|x-delivery-key/);
    const card = page.locator(`a.cs-card[href="/esoko-next/careers/${live.sys.slug}/"]`);
    assert.equal(await card.count(), 1);
    assert.equal(await card.locator("h3").textContent(), field("title"));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await card.focus();
    await card.press("Enter");
    await page.waitForURL(detailUrl);
    await page.waitForLoadState("networkidle");
    await page.getByRole("heading", { name: field("title"), exact: true, level: 1 }).waitFor();
    assert.equal(await page.locator("h1").textContent(), field("title"));
    assert.equal(await page.locator('input[type="file"]').count(), 0);
    assert.equal(await page.locator("#apply").count(), 0);
    assert.equal(await page.locator(".cs-vacancy-description").count(), 1);
    assert.equal(await page.locator(".cs-vacancy-description script, .cs-vacancy-description iframe, .cs-vacancy-description img").count(), 0);
    const apply = page.getByRole("link", { name: "Apply now (opens in a new tab)", exact: true });
    if (applyUrl && !expired) {
      assert.equal(await apply.getAttribute("href"), applyUrl);
      assert.equal(await apply.getAttribute("target"), "_blank");
      assert.equal(await apply.getAttribute("rel"), "noopener noreferrer");
      await apply.focus();
      assert.notEqual(await apply.evaluate(el => getComputedStyle(el).outlineStyle), "none");
      const box = await apply.boundingBox();
      assert.ok(box.width >= 44 && box.height >= 44);
      const popupWait = context.waitForEvent("page");
      await apply.press("Enter");
      const popup = await popupWait;
      await popup.waitForURL(applyUrl);
      await popup.waitForLoadState("domcontentloaded");
      assert.equal(popup.url(), applyUrl);
      await popup.close();
    } else {
      assert.equal(await apply.count(), 0);
      assert.match(await page.locator(".cs-notice").textContent(), expired ? /closed/ : /application link is not available/);
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    if ([360, 1440].includes(width)) {
      await page.screenshot({ path: `/tmp/esoko-careers-delivery-${width}.png`, fullPage: true });
    }
    const filtered = await page.goto(`${base}?q=NO_MATCH_READ_ONLY_CHECK`, { waitUntil: "networkidle" });
    assert.equal(filtered.status(), 200);
    await page.locator(".cs-empty").waitFor();
    assert.match(await page.locator(".cs-empty").textContent(), /No positions match/);
    assert.equal(await page.locator(".cs-empty").getByRole("link", { name: "Clear filters", exact: true }).count(), 1);
    assert.deepEqual(errors, []);
    assert.deepEqual(mutations, []);
    console.log(`PASS ${width}px: CMS role, slug detail, correct application availability, no internal CV form, empty filters, no overflow or console errors; no submissions.`);
    await context.close();
  }
  const raw = await fetch(detailUrl, { redirect: "error" });
  assert.equal(raw.status, 200);
  const html = await raw.text();
  for (const pattern of [/<title>[^<]+Esoko Careers<\/title>/, /property="og:title"/, /name="description"/, /application\/ld\+json/]) {
    assert.match(html, pattern);
  }
  assert.doesNotMatch(html, /ESOKO_WEBSITE_DELIVERY_KEY|x-delivery-key/);
  console.log("PASS raw HTML: title, description, Open Graph and JobPosting JSON-LD; no delivery credentials serialized.");
} finally {
  await browser.close();
}
