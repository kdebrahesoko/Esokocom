import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
import ts from "typescript";
process.env.NEXT_PUBLIC_BASE_PATH = "/esoko-next";
const { siteHref } = await import("../src/lib/site-links.ts");

const navCss = await readFile(new URL("../src/components/site/navigation-refresh.css", import.meta.url), "utf8");
const navbar = await readFile(new URL("../src/components/site/Navbar.tsx", import.meta.url), "utf8");
const ast = ts.createSourceFile("Navbar.tsx", navbar, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
let navDeclaration;
for (const statement of ast.statements) {
  if (ts.isVariableStatement(statement)) {
    navDeclaration ??= statement.declarationList.declarations.find(node => node.name.getText(ast) === "NAV_ITEMS");
  }
}
assert.ok(navDeclaration);
// Evaluate only the literal navigation catalog, replacing icon references with null.
// Never import React, the application, its API client or database.
const nav = JSON.parse(JSON.stringify(vm.runInNewContext(
  `(${navDeclaration.initializer.getText(ast).replace(/icon:\s*\w+/g, "icon: null")})`, {}, { timeout: 1000 },
)));
const products = nav.find(item => item.label === "Products & Services");

test("Marketplace is a fourth internal Ecosystem child and retains its existing destination", () => {
  const entry = navbar.match(/\{ label: 'Marketplace',[^\n]+/g);
  assert.equal(entry?.length, 1, "one shared entry serves desktop and mobile");
  assert.match(entry[0], /icon: ShoppingCart/);
  assert.match(entry[0], /desc: 'Connect Farmers to Buyers'/);
  assert.match(entry[0], /href: '\/solutions\/marketplace'/);
  assert.doesNotMatch(entry[0], /external: true|https:|target:/);
  assert.equal(siteHref("/solutions/marketplace"), "/esoko-next/solutions/marketplace/");
});

test("the ecosystem overview links to Products & Services and has the four requested children", () => {
  const ecosystem = products.columns.find(column => column.heading === "Esoko Platform Ecosystem");
  assert.ok(ecosystem);
  assert.equal(ecosystem.overviewHref, "/products-services");
  assert.equal(siteHref(ecosystem.overviewHref), "/esoko-next/products-services/");
  assert.deepEqual(ecosystem.links.map(link => link.label), ["Insyt & Survey", "Push Messaging", "E Content", "Marketplace"]);
  assert.equal(ecosystem.links[3].href, "/solutions/marketplace");
  assert.equal(ecosystem.links[3].external, undefined);
  assert.ok(products.columns.every(column => !column.links.some(link => link.label === "Marketplace" && column.heading !== "Esoko Platform Ecosystem")));
  assert.deepEqual(products.columns.find(column => column.heading === "Services").links.map(link => link.label),
    ["DCaaS", "Esoko AI Hub", "Software Development", "Messaging Services", "Content Services"]);
});

test("only the requested group becomes linked and both menu variants share the overview renderer", () => {
  for (const item of nav) for (const column of item.columns) {
    assert.equal(Boolean(column.overviewHref), item.label === "Products & Services" && column.heading === "Esoko Platform Ecosystem");
  }
  assert.equal((navbar.match(/<PlatformOverviewLink column=\{col\} onClose=\{onClose\}/g) || []).length, 2);
  const overview = navbar.slice(navbar.indexOf("function PlatformOverviewLink"), navbar.indexOf("function isNavItemActive"));
  assert.match(overview, /href=\{column.overviewHref\}/);
  assert.match(overview, /handleNavLinkClick\(column.overviewHref!, onClose\)/);
  assert.match(overview, /className="ecosystem-overview-link group"/);
  const css = navCss;
  const rule = css.match(/\.ecosystem-overview-link \{[^}]*\}/)?.[0] ?? "";
  assert.match(rule, /min-height: (4[4-9]|5\d)px/, "overview target stays at least 44px");
  assert.match(css, /\.ecosystem-overview-link:focus-visible \{ outline: 3px solid/);
  assert.doesNotMatch(overview, /target=|external: true/);
});

test("both product menus use the same-tab internal renderer and close on navigation", () => {
  const desktop = navbar.slice(navbar.indexOf('const sharedCls = "w-full'), navbar.indexOf("  function NavMenuLink("));
  const mobile = navbar.slice(navbar.indexOf("function MobileNavSection"), navbar.indexOf("function ResourcesMobileSection"));
  for (const [name, source] of [["desktop", desktop], ["mobile", mobile]]) {
    const internal = source.match(/: link\.href \? \(\s*(<Link[\s\S]*?)<\/Link>/)?.[1];
    assert.ok(internal, `${name} has an internal link branch`);
    assert.match(internal, /href=\{link.href\}/);
    assert.match(internal, /handleNavLinkClick\(link.href!, onClose\)/);
    assert.doesNotMatch(internal, /target=|opens in a new tab/);
  }
});

test("other platform navigation destinations remain external", () => {
  for (const url of ["https://insyt-survey.esoko.com/", "https://push.esoko.com/", "https://content-web.esoko.com/"]) {
    const entry = navbar.split("\n").find(line => line.includes(`href: '${url}'`));
    assert.ok(entry);
    assert.match(entry, /external: true/);
  }
});

test("requested Company, Sectors, Products and Resources labels use the exact Lucide icons", () => {
  const expected = {
    "About Esoko": "Sprout", "Our Mission": "Target", "Company Overview": "Building2",
    "Our Impact": "ChartNoAxesCombined", "Gallery": "Images", "Our Leadership": "UsersRound",
    "Careers": "BriefcaseBusiness", "Partners & Certifications": "Handshake",
    "Market Opportunity": "TrendingUp", "Contact Us": "Mail", Agriculture: "Wheat",
    Government: "Landmark", "NGOs & Development": "HeartHandshake", Education: "GraduationCap",
    Sustainability: "Leaf", "Financial Inclusion": "Wallet", "Renewable Energy": "Sun",
    "Supply Chain": "Truck", "Insyt & Survey": "ClipboardList", "Push Messaging": "Send",
    "E Content": "BookOpen", Marketplace: "ShoppingCart", DCaaS: "UsersRound",
    "Esoko AI Hub": "BrainCircuit", "Software Development": "Code2",
    "Messaging Services": "Megaphone", "Content Services": "PenLine",
    Blog: "Newspaper", Webinars: "Video", Events: "Calendar", Podcasts: "Mic",
    "Customer Stories": "Quote", Weather: "CloudSun", Learn: "GraduationCap",
    Guides: "BookMarked", Reports: "FileBarChart", Research: "FileSearch",
    Documentation: "LifeBuoy",
  };
  for (const [label, icon] of Object.entries(expected)) {
    assert.match(navbar, new RegExp(`label: '${label}',\\s+icon: ${icon}`), label);
  }
  assert.match(navbar, /overviewHref: '\/products-services'/);
});

test("desktop and mobile render the same Ecosystem catalog with keyboard and focus support", () => {
  assert.equal((navbar.match(/col\.links\.map\(link =>/g) || []).length, 2);
  assert.equal((navbar.match(/item\.columns\.map\(col =>/g) || []).length, 2);
  assert.match(navbar, /onKeyDown=\{event => \{\s*if \(event\.key === 'ArrowDown'\)/);
  assert.match(navbar, /e\.key === 'Escape'/);
  assert.match(navbar, /focus-visible:outline/);
  assert.match(navCss, /prefers-reduced-motion: reduce/);
});

test("all four top-level triggers have their requested Lucide icons and explicit up/down states", () => {
  assert.match(navbar, /item\.label === 'Company' \? Sprout : item\.label === 'Sectors' \? Wheat : LayoutGrid/);
  assert.match(navbar, /<BookOpen aria-hidden="true" className="h-5 w-5" \/>/);
  assert.match(navbar, /\{isOpen\s*\? <ChevronUp aria-hidden="true" className="h-5 w-5 opacity-70" \/>\s*: <ChevronDown aria-hidden="true" className="h-5 w-5 opacity-70" \/>\}/);
  assert.match(navbar, /\{open \? <ChevronUp aria-hidden="true" className="h-5 w-5" \/> : <ChevronDown aria-hidden="true" className="h-5 w-5" \/>\}/);
  assert.equal((navbar.match(/\{isOpen\s*\? <ChevronUp/g) || []).length, 2, "both desktop top-level menus show an explicit direction");
  assert.equal((navbar.match(/\{open \? <ChevronUp/g) || []).length, 2, "both mobile sections show an explicit direction");
  assert.equal((navbar.match(/w-12 h-12 rounded-lg/g) || []).length, 4, "menu icon tiles are 48px");
  assert.match(navCss, /width: 3rem; height: 3rem/, "the overview icon tile is 48px");
});
