// Read-only Company presentation check; no forms, database or external navigation.
// node artifacts/esoko-next/tests/company-refresh.browser.mjs
import assert from "node:assert/strict";
import { launchBrowser } from "../../esoko-website/tests/browser.mjs";

const origin = process.argv.slice(2).find(value => /^https?:\/\//.test(value))
  || `https://${process.env.REPLIT_DEV_DOMAIN}`;
const browser = await launchBrowser();
try {
  for (const width of [360, 768, 1024, 1440]) {
    const context = await browser.newContext({
      viewport: { width, height: 1000 }, reducedMotion: "reduce",
    });
    await context.route("**/*", route => ["GET", "HEAD", "OPTIONS"].includes(route.request().method())
      ? route.continue() : route.abort());
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
    const response = await page.goto(`${origin}/esoko-next/company/`, { waitUntil: "networkidle" });
    assert.equal(response.status(), 200);
    const html = await response.text();
    assert.match(html, /property="og:title"/);
    assert.match(html, /property="og:image"/);
    assert.match(html, /name="robots"[^>]*noindex/);
    assert.equal(await page.locator("h1").count(), 1);
    await page.waitForFunction(() =>
      Number(getComputedStyle(document.querySelector("h1")).opacity) === 1);
    const explore = page.getByTestId("company-button-explore-story");
    await explore.focus();
    assert.notEqual(await explore.evaluate(element => getComputedStyle(element).outlineStyle === "none"
      && getComputedStyle(element).boxShadow === "none"), true, "Hero action needs visible focus.");
    const box = await explore.boundingBox();
    assert.ok(box.height >= 44 && box.width >= 44);
    if ([360, 1440].includes(width)) {
      await page.screenshot({ path: `/tmp/company-refined-hero-${width}.png` });
    }
    await explore.press("Enter");
    await page.waitForFunction(() => document.querySelector("#overview").getBoundingClientRect().top < 200);
    // Visit every section to exercise lazy image loading and reveal boundaries.
    for (const section of await page.locator(".company-page main section").all()) {
      await section.scrollIntoViewIfNeeded();
    }
    if ([360, 1440].includes(width)) {
      for (const id of ["mission", "vision", "values", "accolades"]) {
        const section = page.locator(`#${id}`);
        await section.scrollIntoViewIfNeeded();
        await section.screenshot({ path: `/tmp/company-${id}-${width}.png` });
      }
    }
    for (const id of ["about", "presence"]) {
      const section = page.locator(`#${id}`);
      await section.scrollIntoViewIfNeeded();
      const image = section.locator("img").first();
      await image.evaluate(element => element.decode());
      assert.ok(await image.evaluate(element => element.naturalWidth > 0));
      assert.equal(await image.getAttribute("loading"), "lazy");
      assert.ok(await image.getAttribute("alt"));
      if ([360, 1440].includes(width)) {
        await section.screenshot({ path: `/tmp/company-refined-${id}-${width}.png` });
      }
    }
    const profiles = page.locator('[data-testid^="team-member-"]');
    assert.equal(await profiles.count(), 9);
    assert.equal(await page.locator('[data-testid^="team-card-linkedin-"]').count(), 9);
    assert.equal(await page.locator("h1").innerText(), "Driving economic empowerment for rural Africa.");
    assert.equal(await page.locator("#mission h2").innerText(),
      "Our mission is to drive economic empowerment for Africa’s rural folks through digital and financial inclusion.");
    assert.equal(await page.locator("#vision h2").innerText(),
      "To be the LEAD Driver of Digital Empowerment among the rural African population");
    const values = page.locator('[data-testid^="core-value-"]');
    assert.equal(await values.count(), 5);
    assert.deepEqual(
      await values.locator("h3").allInnerTexts(),
      ["Teamwork", "Integrity", "Proactiveness", "Innovation", "Customer Experience"],
    );
    for (const link of await page.locator('[data-testid^="team-card-linkedin-"]').all()) {
      const box = await link.boundingBox();
      assert.ok(box && box.height >= 44, "LinkedIn target is at least 44px tall");
      assert.equal(await link.getAttribute("target"), "_blank");
    }
    assert.equal(await page.locator('[data-testid="team-card-linkedin-SM"]').getAttribute("href"),
      "https://www.linkedin.com/in/solomon-mensah-95072896/");
    const charlotte = page.getByTestId("team-card-CO");
    assert.ok(await charlotte.getByText("Charlotte Owusu Ansah, SPHRi™").count());
    assert.ok(await charlotte.getByText("Strategic Human Resource(HR) Lead").count());
    assert.equal(await page.getByText(/\bMr\./).count(), 0, "No Mr. titles");
    assert.equal(await page.locator('[data-testid="accolade-list"] li').count(), 13);
    const awardPhotos = page.locator('[data-testid="accolade-award-gallery"] img');
    assert.equal(await awardPhotos.count(), 2);
    assert.match(await awardPhotos.nth(0).getAttribute("src"), /esoko-team-awards-2023\.webp/);
    assert.equal(
      await awardPhotos.nth(0).getAttribute("alt"),
      "Esoko team members with award plaques at the Ghana Most Respected CEOs Awards 2023.",
    );
    for (const photo of await awardPhotos.all()) {
      await photo.evaluate(image => image.decode());
      assert.ok(await photo.evaluate(image => image.naturalWidth > 0));
      assert.ok(await photo.getAttribute("alt"));
    }
    await profiles.first().scrollIntoViewIfNeeded();
    await profiles.first().focus();
    await profiles.first().press("Enter");
    await page.getByRole("dialog").waitFor();
    await page.keyboard.press("Escape");
    await page.getByRole("dialog").waitFor({ state: "detached" });
    await page.waitForFunction(() =>
      document.querySelector('[data-testid^="team-member-"]') === document.activeElement);
    if ([360, 1440].includes(width)) {
      await page.locator("#team").screenshot({ path: `/tmp/company-refined-team-${width}.png` });
    }
    const gallery = page.locator("#gallery");
    await gallery.scrollIntoViewIfNeeded();
    assert.equal(await gallery.locator('[data-testid^="company-gallery-image-"]').count(), 6);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      `No body overflow at ${width}px`);
    assert.deepEqual(errors, []);
    console.log(`PASS ${width}px: mission copy, award photos, nine leadership profiles, LinkedIn targets, 13 accolades, gallery, no overflow or console/hydration errors.`);
    await context.close();
  }
} finally {
  await browser.close();
}
