import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { ISSUE_REPORTING_URL } from "../src/lib/site-config.ts";

const read = path => readFile(new URL(path, import.meta.url), "utf8");

test("Resources Learn menu places Learn before Guides, links Support Ticket under Documentation, removes Developer Hub, and adds Support Ticket to Footer", async () => {
  assert.equal(ISSUE_REPORTING_URL, "https://issues.esoko.com/");
  const navbar = await read("../src/components/site/Navbar.tsx");
  const footer = await read("../src/components/site/Footer.tsx");
  const learnIdx = navbar.indexOf("label: 'Learn'");
  const guidesIdx = navbar.indexOf("label: 'Guides'");
  assert.ok(learnIdx > 0 && guidesIdx > learnIdx, "Learn must appear before Guides");
  assert.match(navbar, /label: 'Learn'[^\n]*href: '\/resources\/learn'/);
  assert.match(navbar, /label: 'Documentation'[\s\S]*?href: ISSUE_REPORTING_URL[\s\S]*?label: 'Support Ticket'[^\n]*href: ISSUE_REPORTING_URL, external: true/);
  assert.doesNotMatch(navbar, /https:\/\/issues\.esoko\.com/);
  assert.match(navbar, /label: 'Reports'[^\n]*href: '\/resources\/reports'/);
  assert.doesNotMatch(navbar, /Developer Hub/);
  assert.match(footer, /label: 'Learn', href: '\/resources\/learn'/);
  assert.match(footer, /label: 'Support Ticket', href: ISSUE_REPORTING_URL, external: true/);
});

test("desktop and mobile Resources distinguish external links safely without changing internal navigation", async () => {
  const navbar = await read("../src/components/site/Navbar.tsx");
  const desktop = navbar.slice(navbar.indexOf("  function NavMenuLink("), navbar.indexOf("  function NavMenuLink(") + 3100);
  const mobile = navbar.slice(navbar.indexOf("function ResourcesMobileSection"));
  for (const source of [desktop, mobile]) {
    assert.match(source, /link.external && link.href \? \(\s*<a/);
    assert.match(source, /target="_blank"/);
    assert.match(source, /rel="noopener noreferrer"/);
    assert.match(source, /opens in a new tab/);
    assert.match(source, /min-h-11/);
    assert.match(source, /focus-visible:outline-primary/);
    assert.match(source, /onClick=\{onClose\}/);
    assert.match(source, /: link.href \? \(\s*<Link/);
    assert.match(source, /Soon|soon/);
  }
});
