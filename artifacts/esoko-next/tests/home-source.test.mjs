import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("the retained legacy hero preserves its five slides for reference", async () => {
  const original = await readFile(new URL("../../esoko-website/src/components/hero/HeroCarousel.tsx", import.meta.url), "utf8");
  const migrated = await readFile(new URL("../src/components/home/HeroCarousel.tsx", import.meta.url), "utf8");
  const slides = s => s.match(/const SLIDES = \[([\s\S]*?)\] as const;/)?.[1];
  assert.ok(slides(original));
  const normalized = slides(migrated)?.replace(/image: `\$\{ASSET_BASE\}([^`]+)`/g, "image: '$1'")
    .replaceAll("/esoko-next/site-assets/", "/");
  assert.equal(normalized, slides(original));
  assert.equal((slides(migrated).match(/image:/g) ?? []).length, 5);
  assert.match(migrated, /SLIDE_DURATION = 6000/);
});

test("approved streamlined homepage preserves the order of all retained source sections", async () => {
  const original = await readFile(new URL("../../esoko-website/src/pages/HomePage.tsx", import.meta.url), "utf8");
  const migrated = await readFile(new URL("../src/app/[locale]/page.tsx", import.meta.url), "utf8");
  const sections = s => [...s.matchAll(/<(\w+Section)\s*\/>/g)].map(m => m[1]);
  const replaced = ["HeroSection", "WhoWeAreSection", "WhyEsokoSection", "TrustSection", "SolutionsSection",
    "ProductsServicesSection", "SectorsSection", "DeveloperSection", "ResourcesSection", "LeadershipSection", "PartnersSection"];
  const expected = sections(original).map(s => s === "ContactSection" ? "ContactHandoffSection" : s).filter(s => !replaced.includes(s));
  assert.deepEqual(sections(migrated).filter(s => !["ProductsServicesSection", "SocialFollowSection", "TrustSection", "WhoIsEsokoSection", "ImpactSection", "WeatherPreviewSection"].includes(s)), expected.filter(s => s !== "ImpactSection"));
  // The weather preview was approved for the homepage, directly after Impact.
  assert.match(migrated, /\} \/>\s*<ImpactSection \/>\s*<WeatherPreviewSection \/>\s*<PlatformDemoSection \/>/);
  for (const removed of replaced.filter(s => !["HeroSection", "WhoWeAreSection", "WhyEsokoSection", "TrustSection"].includes(s))) {
    assert.ok(!migrated.includes(removed), `${removed} is no longer imported or rendered on the homepage`);
  }
  assert.doesNotMatch(migrated, /SolutionsSection/);
  assert.match(migrated, /<QuietSignalOpening afterHero=\{\s*<>\s*<TrustSection\s*\/>\s*<WhoIsEsokoSection\s*\/>\s*<\/>\s*\} \/>/);
  assert.equal((migrated.match(/<QuietSignalOpening\b/g) ?? []).length, 1);
  assert.equal((migrated.match(/<TrustSection\s*\/>/g) ?? []).length, 1);
  assert.doesNotMatch(migrated, /<(HeroCarousel|WhoWeAreSection|WhyEsokoSection)\b/);
  assert.ok(migrated.indexOf("<QuietSignalOpening") < migrated.indexOf("<PlatformDemoSection"));
  assert.equal((migrated.match(/<SocialFollowSection\s*\/>/g) ?? []).length, 1);
  assert.equal(sections(migrated).at(-1), "SocialFollowSection");
  assert.ok(migrated.indexOf("<ContactHandoffSection") < migrated.indexOf("<SocialFollowSection"));
});

test("the approved three-slide hero replaces only the live photo hero, not later sections", async () => {
  const opening = await readFile(new URL("../src/components/home/QuietSignalOpening.tsx", import.meta.url), "utf8");
  const hero = await readFile(new URL("../src/components/home/HomepageHero.tsx", import.meta.url), "utf8");
  assert.match(opening, /photo-hero-opening/);
  assert.match(opening, /<HomepageHero \/>/);
  assert.match(hero, /Connecting last-mile communities with services through digital innovation/);
  assert.equal((hero.match(/<article\b/g) ?? []).length, 3);
  assert.doesNotMatch(opening, /HeroCarousel|SLIDES|SLIDE_DURATION|A useful message can make the next step clearer/);
});

test("platform demo does not randomize its initial server-rendered marker geometry", async () => {
  const source = await readFile(new URL("../src/components/home/sections/PlatformDemoSection.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(source, /Math\.random\s*\(/);
});
