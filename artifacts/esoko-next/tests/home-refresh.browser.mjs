/**
 * Read-only homepage/chrome regression check. Blocks all mutation requests and
 * never submits forms. Run from the repository root with the dev workflow up.
 */
import assert from "node:assert/strict";
import { launchBrowser } from "../../esoko-website/tests/browser.mjs";

const origin = process.env.REPLIT_DEV_DOMAIN
  ? `https://${process.env.REPLIT_DEV_DOMAIN}`
  : "http://localhost:80";
const base = `${origin}/esoko-next/`;
const browser = await launchBrowser();
const luminance = rgb => rgb.map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
  .reduce((n, v, i) => n + v * [.2126, .7152, .0722][i], 0);
const contrast = (a, b) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + .05) / (dark + .05);
};

try {
  for (const width of process.argv.includes("--legacy-only") ? [] : [360, 768, 1024, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 1000 }, reducedMotion: "no-preference" });
    const page = await context.newPage();
    const errors = [];
    const mutations = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
    await page.route("**/*", route => {
      if (["GET", "HEAD", "OPTIONS"].includes(route.request().method())) return route.continue();
      mutations.push(route.request().method());
      return route.abort();
    });
    const response = await page.goto(base, { waitUntil: "networkidle" });
    assert.equal(response.status(), 200);
    const raw = await response.text();
    assert.match(raw, /<title>Esoko \| Digital Tools for African Agriculture<\/title>/);
    assert.match(raw, /name="robots" content="noindex, nofollow"/);
    assert.match(raw, /property="og:title"/);
    assert.match(raw, /application\/ld\+json/);

    const nav = page.getByTestId("navbar");
    assert.equal(await nav.getByRole("link", { name: "Pricing", exact: true }).count(), 0);
    const mobile = page.getByTestId("nav-mobile-toggle");
    if (await mobile.isVisible()) {
      await mobile.focus();
      await page.keyboard.press("Enter");
      await page.getByTestId("mobile-get-started").waitFor({ state: "visible" });
      assert.equal(await page.getByTestId("mobile-get-started").getAttribute("href"), "https://insyt-survey.esoko.com/");
      assert.equal(await nav.getByRole("link", { name: "Pricing", exact: true }).count(), 0);
      await page.keyboard.press("Escape");
      assert.equal(await mobile.getAttribute("aria-expanded"), "false");
    } else {
      const company = nav.getByRole("button", { name: "Company", exact: true });
      await company.focus();
      await page.keyboard.press("Enter");
      assert.equal(await company.getAttribute("aria-expanded"), "true");
      await page.keyboard.press("Escape");
      assert.equal(await company.getAttribute("aria-expanded"), "false");
      assert.equal(await company.evaluate(el => getComputedStyle(el).outlineStyle), "solid");
    }
    await page.getByRole("button", { name: "Pause automatic slides", exact: true }).click();
    for (const name of ["Products & Services", "Built for Every Sector", "Build on Esoko", "Knowledge & Insights", "Our Leadership Team", "Our Partners"]) {
      assert.equal(await page.getByRole("heading", { name, exact: true }).count(), 0, `${name} removed from homepage`);
    }
    const trust = page.getByTestId("trusted-partners");
    await trust.scrollIntoViewIfNeeded();
    await page.mouse.move(0, 0);
    const track = page.locator(".partner-logo-track");
    assert.notEqual(await track.evaluate(el => getComputedStyle(el).animationName), "none");
    await page.getByRole("button", { name: "Pause logo scrolling", exact: true }).click();
    assert.equal(await track.evaluate(el => getComputedStyle(el).animationPlayState), "paused");
    await page.getByRole("button", { name: "Resume logo scrolling", exact: true }).click();
    assert.equal(await trust.locator(".partner-logo-copy[aria-hidden=true]").count(), 12);
    const logo = trust.locator("img").first();
    await logo.evaluate(el => el.decode());
    assert.deepEqual(await logo.evaluate(el => [getComputedStyle(el).filter, getComputedStyle(el).opacity]), ["none", "1"]);
    if ([360, 1440].includes(width)) await trust.screenshot({ path: `/tmp/esoko-refined-trust-${width}.png` });

    const story = page.locator(".esoko-story-featured");
    await story.scrollIntoViewIfNeeded();
    const thumbnail = story.locator("img");
    await thumbnail.evaluate(el => el.decode());
    assert.ok(decodeURIComponent(await thumbnail.getAttribute("src")).includes("/site-assets/home/evolution-thumbnail.webp"));
    assert.equal(await page.locator(".qsr-about, .qsr-services").count(), 0);
    assert.equal(await page.locator(".quiet-signal-opening + .home-impact + .home-platform").count(), 1);
    const impactImage = page.locator(".home-impact-photo");
    await impactImage.evaluate(el => el.decode());
    assert.ok(decodeURIComponent(await impactImage.getAttribute("src")).includes("/site-assets/home/impact-community.webp"));
    assert.equal(await impactImage.evaluate(el => getComputedStyle(el).objectFit), "contain");
    assert.ok(await page.locator(".home-impact-value").first().evaluate(el => parseFloat(getComputedStyle(el).fontSize) >= 40));
    if ([360, 1440].includes(width)) {
      await story.screenshot({ path: `/tmp/esoko-updated-story-${width}.png` });
      await page.locator(".home-impact").screenshot({ path: `/tmp/esoko-updated-impact-${width}.png` });
    }
    assert.equal(await page.locator(".esoko-story-videos iframe").count(), 0, "no video eagerly loaded");
    assert.equal(await page.locator("#contact form").count(), 1, "real contact form retained without submitting");
    const footer = page.locator(".esoko-orange-footer");
    await footer.scrollIntoViewIfNeeded();
    assert.equal(await footer.getByRole("link", { name: "Pricing", exact: true }).count(), 1);
    assert.equal(await footer.locator(".esoko-social-footer-link svg").count(), 5);
    const colors = await footer.evaluate(el => [getComputedStyle(el).backgroundColor, getComputedStyle(el).color].map(c => c.match(/[\d.]+/g).slice(0, 3).map(Number)));
    assert.ok(contrast(...colors) >= 4.5, "normal footer text passes AA");
    for (const link of await footer.locator("a").all()) {
      const box = await link.boundingBox();
      assert.ok(box.height >= 44, "footer touch targets are at least 44px");
    }
    if ([360, 1440].includes(width)) await footer.screenshot({ path: `/tmp/esoko-refined-footer-${width}.png` });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "no horizontal body overflow");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForFunction(() => document.querySelectorAll(".partner-logo-card").length === 12);
    assert.equal(await track.evaluate(el => getComputedStyle(el).animationName), "none");
    assert.deepEqual(mutations, [], "no form or other mutation requests");
    assert.deepEqual(errors, [], "no hydration or browser errors in a clean profile");
    console.log(`PASS ${width}px: navigation keyboard, removed sections, logos/pause/reduced motion, thumbnail, live form retained, footer contrast/touch targets, no overflow or console errors`);
    await context.close();
  }
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.route("**/*", route =>
    ["GET", "HEAD", "OPTIONS"].includes(route.request().method()) ? route.continue() : route.abort());
  await page.goto(`${base}#solutions`, { waitUntil: "networkidle" });
  await page.waitForURL(url => url.pathname === "/esoko-next/products-services/");
  assert.equal(new URL(page.url()).pathname, "/esoko-next/products-services/");
  console.log("PASS legacy #solutions bookmark redirects to Products & Services");
  await context.close();
} finally {
  await browser.close();
}
