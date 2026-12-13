import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { hashKey, textKey, translateProps, translateText, mayNeedTranslation } from "../i18n-jsx/core.js";
import { localizeHref, localizePath, stripLocalePrefix, localizeAbsoluteUrl } from "../src/i18n/paths.ts";
import { LOCALES, routableLocales, publishedLocales, DEFAULT_LOCALE } from "../src/i18n/locales.ts";
import { normalizeSitePath } from "../src/lib/site-links.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = rel => readFile(path.join(ROOT, rel), "utf8");
const catalog = (pairs) => Object.fromEntries(pairs.map(([en, tr]) => [hashKey(textKey(en)), tr]));

test("English rendering is a passthrough: props are returned untouched", () => {
  const props = { children: ["Request a demo", 3, " farmers"], title: "Esoko", href: "/esoko-next/company/" };
  assert.equal(translateProps("a", props, null), props);
  assert.equal(translateText(null, "Request a demo"), "Request a demo");
});

test("translations apply to text children and text attributes, keeping surrounding whitespace", () => {
  const i18n = { locale: "fr", catalog: catalog([["Request a demo", "Demander une démo"], ["Close menu", "Fermer le menu"]]), localizeHref: h => localizeHref(h, "fr") };
  const out = translateProps("button", { children: "\n  Request a demo ", "aria-label": "Close menu", className: "Request a demo" }, i18n);
  assert.equal(out.children, "\n  Demander une démo ");
  assert.equal(out["aria-label"], "Fermer le menu");
  assert.equal(out.className, "Request a demo", "class names are never translated");
  const link = translateProps("a", { href: "/esoko-next/company/#team", children: "x" }, i18n);
  assert.equal(link.href, "/esoko-next/fr/company/#team");
});

test("translate=no, hrefLang links, scripts and untranslated text are left alone", () => {
  const i18n = { locale: "fr", catalog: catalog([["English", "Anglais"]]), localizeHref: h => localizeHref(h, "fr") };
  assert.equal(translateProps("span", { translate: "no", children: "English" }, i18n).children, "English");
  assert.equal(translateProps("script", { children: "English" }, i18n).children, "English");
  assert.equal(translateProps("a", { href: "/esoko-next/", hrefLang: "en", children: "x" }, i18n).href, "/esoko-next/");
  assert.equal(translateProps("p", { children: "Not in the catalog" }, i18n).children, "Not in the catalog");
  assert.equal(mayNeedTranslation("div", { className: "x", children: undefined }), false);
});

test("language paths keep English URLs and prefix other languages after the basePath", () => {
  assert.deepEqual(stripLocalePrefix("/fr/company/"), { locale: "fr", path: "/company/" });
  assert.deepEqual(stripLocalePrefix("/company/"), { locale: "en", path: "/company/" });
  assert.deepEqual(stripLocalePrefix("/free/"), { locale: "en", path: "/free/" });
  assert.deepEqual(stripLocalePrefix("/en"), { locale: "en", path: "/" }, "internal English path used during prerendering");
  assert.equal(normalizeSitePath("/en"), "/");
  assert.equal(localizePath("/", "fr"), "/fr/");
  assert.equal(localizePath("/sectors/agriculture/?x=1#y", "fr"), "/fr/sectors/agriculture/?x=1#y");
  assert.equal(localizePath("/fr/company/", "en"), "/company/");
  assert.equal(localizePath("/admin/login", "fr"), "/admin/login", "non-site paths are not prefixed");
  assert.equal(localizeHref("/esoko-next/", "fr"), "/esoko-next/fr/");
  assert.equal(localizeHref("/esoko-next/site-assets/esoko-logo.png", "fr"), "/esoko-next/site-assets/esoko-logo.png");
  assert.equal(localizeHref("https://marketplace.esoko.com/", "fr"), "https://marketplace.esoko.com/");
  assert.equal(localizeHref("#contact", "fr"), "#contact");
  assert.equal(localizeHref("/esoko-next/company/", "en"), "/esoko-next/company/");
  assert.equal(localizeAbsoluteUrl("https://www.esoko.com/esoko-next/pricing/", "fr"), "https://www.esoko.com/esoko-next/fr/pricing/");
  assert.equal(normalizeSitePath("/fr/company/"), "/company");
  assert.equal(normalizeSitePath("/fr/"), "/");
});

test("single language config: English and French complete, Twi/Ewe/Hausa awaiting staff translation", () => {
  const byCode = Object.fromEntries(LOCALES.map(l => [l.code, l]));
  assert.equal(DEFAULT_LOCALE, "en");
  assert.equal(byCode.en.status, "complete");
  assert.equal(byCode.fr.status, "complete");
  for (const code of ["tw", "ee", "ha"]) assert.equal(byCode[code].status, "awaiting");
  assert.deepEqual(LOCALES.map(l => l.name), ["English", "Français", "Twi", "Eʋegbe", "Hausa"]);
  assert.deepEqual(publishedLocales().map(l => l.code), ["en", "fr"]);
  assert.ok(routableLocales().every(l => l.status !== "awaiting"));
});

test("English and French are routable on production and development while awaiting languages stay hidden", () => {
  const saved = { node: process.env.NODE_ENV, flag: process.env.NEXT_PUBLIC_ESOKO_SHOW_DRAFT_LOCALES };
  try {
    delete process.env.NEXT_PUBLIC_ESOKO_SHOW_DRAFT_LOCALES;
    process.env.NODE_ENV = "production";
    assert.deepEqual(routableLocales().map(l => l.code), ["en", "fr"]);
    process.env.NODE_ENV = "development";
    assert.deepEqual(routableLocales().map(l => l.code), ["en", "fr"]);
  } finally {
    process.env.NODE_ENV = saved.node;
    if (saved.flag === undefined) delete process.env.NEXT_PUBLIC_ESOKO_SHOW_DRAFT_LOCALES; else process.env.NEXT_PUBLIC_ESOKO_SHOW_DRAFT_LOCALES = saved.flag;
  }
});

test("local languages contain no machine translations", async () => {
  for (const code of ["tw", "ee", "ha"]) {
    const messages = JSON.parse(await read(`src/i18n/messages/${code}.json`));
    assert.deepEqual(Object.values(messages).filter(Boolean), [], `${code} must be translated by Esoko staff`);
  }
});

test("French catalog is keyed by current English text and covers most of it", async () => {
  const fr = JSON.parse(await read("src/i18n/messages/fr.json"));
  const extracted = JSON.parse(await read("translations/extracted.json"));
  const strings = new Set([extracted.siteWide.strings, ...Object.values(extracted.pages).map(p => p.strings)].flat());
  const covered = [...strings].filter(s => s in fr).length;
  assert.ok(covered / strings.size > 0.95, `French covers ${covered}/${strings.size}`);
  for (const [english, french] of Object.entries(fr)) {
    assert.equal(typeof french, "string", english);
  }
});

test("every public route activates its language before rendering", async () => {
  async function walk(dir) {
    const out = [];
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) out.push(...await walk(full));
      else if (/^(page|layout)\.tsx$/.test(entry.name)) out.push(full);
    }
    return out;
  }
  const files = await walk(path.join(ROOT, "src/app/[locale]"));
  assert.ok(files.length >= 16);
  for (const file of files) {
    const source = await readFile(file, "utf8");
    assert.match(source, /await initRequestLocale\(params\)/, path.relative(ROOT, file));
    if (/generateMetadata/.test(source) && !file.replaceAll("\\", "/").endsWith("[locale]/layout.tsx")) {
      assert.match(source, /localizeMetadata\(/, path.relative(ROOT, file));
    }
  }
  const tsconfig = JSON.parse(await read("tsconfig.json"));
  assert.equal(tsconfig.compilerOptions.jsxImportSource, "@esoko/i18n-jsx");
  const layout = await read("src/app/[locale]/layout.tsx");
  assert.match(layout, /<html lang=\{locale\} dir=/);
  assert.match(layout, /dynamicParams = false/);
});

test("switcher shows native names, no flags, and 44px targets", async () => {
  const switcher = await read("src/components/site/LanguageSwitcher.tsx");
  assert.match(switcher, /routableLocales\(\)/);
  assert.match(switcher, /locales\.length < 2\) return null/);
  assert.match(switcher, /min-h-11/);
  assert.doesNotMatch(switcher, /flag|🇫|🇬/i);
  const suggestion = await read("src/components/site/LanguageSuggestion.tsx");
  assert.doesNotMatch(suggestion, /router\.(push|replace)|location\.(assign|replace)\(/, "suggestions never redirect on their own");
});
