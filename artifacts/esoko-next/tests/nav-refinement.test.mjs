import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");
const navbar = await read("../src/components/site/Navbar.tsx");
const navCss = await read("../src/components/site/navigation-refresh.css");
const assistantCss = await read("../src/components/assistant/assistant.css");

test("Ask Esoko launcher uses the approved accessible darker orange with white text", () => {
  const rule = assistantCss.match(/\.esoko-assistant \.ea-launcher \{[^}]*\}/)?.[0] ?? "";
  assert.match(rule, /background: #C0570C/);
  assert.match(rule, /color: hsl\(var\(--background\)\)/);
  assert.match(assistantCss, /\.esoko-assistant \.ea-launcher:focus-visible \{[^}]*outline-color/);
});

test("navbar icons share one Lucide stroke weight and one tile size", () => {
  assert.match(navCss, /\.esoko-navbar svg\.lucide \{ stroke-width: 1\.75; \}/);
  assert.doesNotMatch(navbar, /<Icon className="w-3\.5 h-3\.5/);
  assert.doesNotMatch(navbar, /w-7 h-7 rounded-md/);
});

test("menu icons are not reused for unrelated entries within a menu", () => {
  for (const label of ["Push Messaging", "Messaging Services", "E Content", "Content Services"]) {
    assert.match(navbar, new RegExp(`label: '${label}',\\s+icon: \\w+`));
  }
  const iconOf = (label) => navbar.match(new RegExp(`label: '${label}',\\s+icon: (\\w+)`))?.[1];
  assert.notEqual(iconOf("Push Messaging"), iconOf("Messaging Services"));
  assert.notEqual(iconOf("E Content"), iconOf("Content Services"));
  assert.notEqual(iconOf("Documentation"), "Globe2");
});

test("navigation does not reintroduce Pricing or Staff login", () => {
  assert.doesNotMatch(navbar, /['"]\/pricing['"]/);
  assert.doesNotMatch(navbar, /Staff login/i);
});
