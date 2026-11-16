import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = name => readFile(new URL(`../src/components/home/sections/${name}`, import.meta.url), "utf8");

test("all five real platform screenshots exist, with no public EXIF or XMP chunks", async () => {
  const component = await source("PlatformDemoSection.tsx");
  for (const [label, file] of [
    ["Maps", "maps.webp"], ["Analytics", "analytics.webp"], ["Survey Builder", "survey-builder.webp"],
    ["Messaging", "messaging.webp"], ["Marketplace", "marketplace.webp"],
  ]) {
    assert.ok(component.includes(`label: "${label}"`));
    assert.ok(component.includes(`image: "${file}"`));
    const image = await readFile(new URL(`../public/site-assets/home/platform/${file}`, import.meta.url));
    assert.equal(image.toString("ascii", 0, 4), "RIFF");
    assert.equal(image.toString("ascii", 8, 12), "WEBP");
    for (let offset = 12; offset + 8 <= image.length;) {
      const chunk = image.toString("ascii", offset, offset + 4);
      assert.ok(!["EXIF", "XMP "].includes(chunk), `${file} metadata removed`);
      const size = image.readUInt32LE(offset + 4);
      offset += 8 + size + (size % 2);
    }
  }
  assert.match(component, /import Image from "next\/image"/);
  assert.match(component, /NEXT_BASE_PATH/);
  assert.doesNotMatch(component, /MapsMock|AnalyticsMock|SurveyMock|MessagingMock|MarketplaceMock|transparenttextures/);
});

test("platform viewer has keyboard tabs, dialog, loading, failure and retry states", async () => {
  const component = await source("PlatformDemoSection.tsx");
  for (const value of ['role="tablist"', 'role="tabpanel"', 'aria-selected=', 'tabIndex=', '"ArrowRight"', '"ArrowLeft"', '"Home"', '"End"', "showModal()", 'onClose=', 'aria-busy=', 'role="alert"', 'role="status"', "Try again"]) {
    assert.ok(component.includes(value), value);
  }
  assert.match(component, /sizes=/);
  assert.doesNotMatch(component, /\bpriority\b/);
  const css = await source("platform-showcase.css");
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /:focus-visible/);
});

test("removed product sections hand off old Solutions links through the central route map", async () => {
  const home = await readFile(new URL("../src/app/page.tsx", import.meta.url), "utf8");
  const { siteHref } = await import("../src/lib/site-links.ts");
  assert.doesNotMatch(home, /SolutionsSection/);
  assert.doesNotMatch(home, /ProductsServicesSection/);
  assert.equal(siteHref("/#solutions"), "/esoko-next/products-services/");
});

test("impact preserves all eight existing metric values and labels in server-rendered content", async () => {
  const current = await source("ImpactSection.tsx");
  const original = await readFile(new URL("../../esoko-website/src/components/sections/ImpactSection.tsx", import.meta.url), "utf8");
  const stats = value => [...value.matchAll(/end:\s*(\d+),\s*suffix:\s*['"]([^'"]+)['"],\s*label:\s*['"]([^'"]+)['"]/g)].map(match => match.slice(1));
  assert.equal(stats(current).length, 8);
  assert.deepEqual(stats(current), stats(original));
  assert.match(current, /hands-holding-maize-kernels\.webp/);
  assert.match(current, /text-brand/);
  assert.doesNotMatch(current, /use client|CountUp|bg-primary|transparenttextures|Math\.random|Date\.now/);
});
