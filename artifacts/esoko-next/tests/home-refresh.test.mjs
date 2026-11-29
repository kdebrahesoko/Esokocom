import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { siteHref, HOME_SECTION_DESTINATIONS } from "../src/lib/site-links.ts";

const read = path => readFile(new URL(`../src/${path}`, import.meta.url), "utf8");

test("every removed homepage fragment has a central, real destination", async () => {
  for (const [fragment, path] of Object.entries(HOME_SECTION_DESTINATIONS)) {
    assert.equal(siteHref(`/#${fragment}`), siteHref(path));
    assert.equal(siteHref(`/esoko-next/#${fragment}`), siteHref(path));
  }
  assert.equal(siteHref("#resources"), "#resources", "non-homepage local anchors are untouched");
  assert.equal(siteHref("/company#partners"), "/esoko-next/company/#partners");
  const hash = await read("components/home/HashScroll.tsx");
  assert.match(hash, /HOME_SECTION_DESTINATIONS\[decoded\]/);
  // Same destination, kept in the visitor's language (English paths are unchanged).
  assert.match(hash, /router\.replace\(localizePath\(destination, locale\)\)/);
  assert.doesNotMatch(hash, /router\.replace\(siteHref/);
  assert.match(hash, /removeEventListener\('hashchange'/);
});

test("logo scrolling includes mobile, pause controls, full-colour marks and reduced-motion fallback", async () => {
  const component = await read("components/home/sections/TrustSection.tsx");
  const utilities = await read("app/[locale]/home.css");
  const css = await read("app/[locale]/home-refresh.css");
  assert.doesNotMatch(utilities, /@media \(max-width: 767px\), \(prefers-reduced-motion/);
  assert.match(utilities, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(component, /className="flex justify-center mb-4"/);
  assert.match(component, /aria-pressed=\{userPaused\}/);
  assert.match(component, /onMouseEnter=.*setPaused\(true\)/);
  assert.match(component, /onFocus=.*setPaused\(true\)/);
  assert.match(component, /aria-hidden=\{i >= LOGOS\.length \? true : undefined\}/);
  assert.doesNotMatch(component, /grayscale opacity-75/);
  assert.match(css, /partner-logo-image[^}]*opacity: 1; filter: none/);
  assert.match(css, /partner-logo-copy \{ display: none/);
});

test("shared orange footer retains central links and official monochrome social icons", async () => {
  const footer = await read("components/site/Footer.tsx");
  const css = await read("components/site/footer-refresh.css");
  const nav = await read("components/site/Navbar.tsx");
  assert.match(footer, /className="esoko-orange-footer"/);
  assert.match(footer, /label: 'Pricing', href: '\/pricing'/);
  assert.match(footer, /<SocialLinks compact \/>/);
  assert.doesNotMatch(footer, /filter:|invert\(/);
  assert.match(css, /background: var\(--footer-orange\)/);
  assert.match(css, /--footer-orange: #C0570C/);
  assert.match(css, /color: hsl\(var\(--background\)\)/);
  assert.doesNotMatch(css, /color: #000/);
  assert.match(css, /min-height: 44px/);
  assert.doesNotMatch(nav, /href="\/pricing"|nav-pricing|mobile-pricing/);
});

test("public navigation has no staff entry in desktop, mobile or Resources menus", async () => {
  const nav = await read("components/site/Navbar.tsx");
  assert.doesNotMatch(nav, /\/admin\/login|Staff Login|Staff login|HR Login|Content Login|site-menu-login/);
});

test("open positions is visible without JavaScript or intersection animation", async () => {
  const careers = await read("components/home/sections/CareersSection.tsx");
  assert.match(careers, /View open positions/);
  assert.match(careers, /home-careers-action/);
  assert.doesNotMatch(careers, /motion\.|whileInView|opacity: 0|use client/);
  const css = await read("app/[locale]/home-refresh.css");
  assert.match(css, /\.home-careers-action \{[\s\S]*?opacity: 1/);
});

test("mobile WhatsApp shortcut has a compact target and an explicit accessible name", async () => {
  const source = await read("components/site/WhatsAppContact.tsx");
  const css = await read("components/site/whatsapp-contact.css");
  assert.match(source, /aria-label="Chat with Esoko on WhatsApp \(opens in a new tab\)"/);
  assert.match(css, /\.site-whatsapp-caption \{ display: none; \}/);
  assert.match(css, /width: calc\(var\(--spacing\) \* 12\)/);
});

test("only the featured story thumbnail is replaced; playback, fallback and video IDs remain", async () => {
  const player = await read("components/home/sections/StoryVideos.tsx");
  assert.match(player, /src=\{featured\s*\? `\$\{NEXT_BASE_PATH\}\/site-assets\/home\/evolution-thumbnail\.webp`\s*: `https:\/\/i\.ytimg\.com\/vi\/\$\{video\.id\}\/hqdefault\.jpg`\}/);
  for (const id of ["5TRjt4fyrU0", "NIzzcknUmRY", "QJwhX5rIFmg"]) assert.ok(player.includes(id));
  assert.match(player, /onError=/);
  assert.match(player, /youtube-nocookie\.com\/embed/);
  assert.match(player, /if \(event\.key === "Escape"/);
});

test("homepage refinement preserves live form and screenshot viewer boundaries", async () => {
  const home = await read("app/[locale]/page.tsx");
  const contact = await read("components/home/sections/ContactHandoffSection.tsx");
  const careers = await read("components/home/sections/CareersSection.tsx");
  const showcase = await read("components/home/sections/PlatformDemoSection.tsx");
  assert.match(home, /home-refined/);
  assert.match(contact, /<ContactForm \/>/);
  assert.match(showcase, /role="tablist"/);
  assert.match(showcase, /showModal\(\)/);
  assert.match(careers, /href=\{siteHref\('\/careers'\)\}/);
  assert.doesNotMatch(careers, /transparenttextures|bg-gradient/);
});

test("the approved homepage photos are optimized metadata-free WebP copies", async () => {
  for (const name of ["esoko-story-collage", "impact-community", "evolution-thumbnail", "evolution-ribbon-cutting", "evolution-esoko-group"]) {
    const data = await readFile(new URL(`../public/site-assets/home/${name}.webp`, import.meta.url));
    assert.ok(data.length < 150_000, `${name} stays below 150 KB`);
    assert.equal(data.toString("ascii", 0, 4), "RIFF");
    assert.equal(data.toString("ascii", 8, 12), "WEBP");
    assert.doesNotMatch(data.toString("latin1"), /EXIF|XMP |ICCP/);
  }
});
