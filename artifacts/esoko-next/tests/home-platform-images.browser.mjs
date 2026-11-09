// Read-only UI checks: never submit forms or invoke a product platform.
import assert from "node:assert/strict";
import { launchBrowser } from "../../esoko-website/tests/browser.mjs";

const origin = `https://${process.env.REPLIT_DEV_DOMAIN}`;
const browser = await launchBrowser();
try {
  for (const width of [360, 768, 1024, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 1000 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
    await page.route("**/*", route =>
      ["GET", "HEAD", "OPTIONS"].includes(route.request().method()) ? route.continue() : route.abort());
    assert.equal((await page.goto(origin + "/esoko-next/", { waitUntil: "networkidle" })).status(), 200);
    assert.equal(await page.getByText("Our Platform. Your Impact.", { exact: true }).count(), 0);
    assert.equal(await page.locator("#solutions").count(), 1);
    assert.equal(await page.locator("#products-services #solutions").count(), 1);
    assert.equal(await page.locator("h1").count(), 1);
    const panel = page.getByRole("tabpanel", { name: "Maps", exact: true });
    await page.locator("#demo").scrollIntoViewIfNeeded();
    for (const label of ["Maps", "Analytics", "Survey Builder", "Messaging", "Marketplace"]) {
      const tab = page.getByRole("tab", { name: label, exact: true });
      await tab.click();
      assert.equal(await tab.getAttribute("aria-selected"), "true");
      const image = page.locator("#platform-panel img");
      await image.evaluate(element => element.decode());
      assert.ok(await image.evaluate(element => element.naturalWidth > 0));
      await page.locator("#platform-panel [role='status']").waitFor({ state: "hidden" });
      const box = await tab.boundingBox();
      assert.ok(box.width >= 44 && box.height >= 44);
    }
    await page.getByRole("tab", { name: "Marketplace", exact: true }).focus();
    await page.keyboard.press("Home");
    assert.equal(await page.getByRole("tab", { name: "Maps", exact: true }).getAttribute("aria-selected"), "true");
    await page.keyboard.press("ArrowRight");
    assert.equal(await page.getByRole("tab", { name: "Analytics", exact: true }).getAttribute("aria-selected"), "true");
    assert.ok(await page.getByRole("tab", { name: "Analytics", exact: true }).evaluate(element =>
      element.matches(":focus-visible") && getComputedStyle(element).outlineStyle !== "none"));
    const enlarge = page.getByRole("button", { name: "Enlarge Analytics screenshot" });
    await enlarge.click();
    await page.getByRole("dialog").waitFor({ state: "visible" });
    assert.equal(await page.locator("dialog").evaluate(element => element.open), true);
    await page.keyboard.press("Escape");
    assert.equal(await page.locator("dialog").evaluate(element => element.open), false);
    assert.equal(await enlarge.evaluate(element => element === document.activeElement), true);
    const impact = page.locator("section[aria-labelledby='impact-heading']");
    await impact.scrollIntoViewIfNeeded();
    await impact.locator("img").evaluate(element => element.decode());
    assert.equal(await impact.locator(".text-brand").count(), 8);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.deepEqual(errors, []);
    if ([360, 1440].includes(width)) {
      await impact.screenshot({ path: `/tmp/esoko-home-impact-${width}.png` });
      await page.locator("#demo").screenshot({ path: `/tmp/esoko-home-platform-${width}.png` });
    }
    console.log(`PASS ${width}px: all five images, keyboard tabs, viewer/Escape/focus return, impact, no overflow/errors`);
    await context.close();
  }
} finally {
  await browser.close();
}
