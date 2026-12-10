import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { createRequire } from "node:module";
import { deadlineDate } from "../src/lib/careers.ts";

const require = createRequire(new URL("../package.json", import.meta.url));
const ts = require("typescript");
const source = fs.readFileSync(new URL("../src/lib/careers-delivery.ts", import.meta.url), "utf8");
const exports = {};
vm.runInNewContext(ts.transpileModule(source, { compilerOptions: {
  module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true,
} }).outputText, {
  exports, URL, AbortSignal, fetch: () => { throw new Error("Real requests are forbidden in delivery unit tests."); },
  require: name => {
    if (name === "./careers") return { deadlineDate };
    assert.equal(name, "sanitize-html");
    return require("sanitize-html");
  },
});
const { deliveryVacancy, safeApplicationUrl, vacancyBody, deliveryJobs, deliveryJob, deliveryPage } = exports;
const localized = value => ({ "en-US": value });
const entry = (slug = "field-officer") => ({
  sys: { type: "Entry", contentType: { sys: { id: "vacancy" } }, slug,
    id: "cms-only-id", publishedAt: "2026-01-01T10:00:00Z", createdAt: "2026-01-01T09:00:00Z" },
  fields: {
    title: localized("Field officer"), summary: localized("Work with farmers."),
    body: localized("<p>Support farmers.</p><ul><li>Collect data</li></ul>"),
    department: localized("Operations"), location: localized(" Accra "),
    employmentType: localized("Full-time"), closingDate: localized("2099-12-31"),
    applyUrl: localized("https://forms.example.invalid/apply"),
  },
});
const settings = fetcher => ({ endpoint: "https://content.example.invalid/entries", key: "test-only-not-a-real-key", fetcher });
const response = (items, total = items.length, skip = 0) =>
  new Response(JSON.stringify({ items, total, skip, limit: 10 }), { status: 200 });

test("maps the verified localized fields and sys slug to the existing public view model", () => {
  const job = deliveryVacancy(entry());
  assert.equal(job.id, "field-officer");
  assert.equal(job.slug, "field-officer");
  assert.equal(job.title, "Field officer");
  assert.equal(job.department, "Operations");
  assert.equal(job.location, "Accra");
  assert.equal(job.type, "Full-time");
  assert.equal(job.deadline, "2099-12-31");
  assert.equal(job.applicationMode, "external");
  assert.equal(job.applicationUrl, "https://forms.example.invalid/apply");
  assert.equal(job.about, "Work with farmers.");
  assert.ok(job.bodyHtml.includes("<ul><li>Collect data</li></ul>"));
  assert.equal(JSON.stringify(job).includes("cms-only-id"), false);
});

test("supports plain field strings without guessing another locale", () => {
  const item = entry(); item.fields.title = "Plain title";
  assert.equal(deliveryVacancy(item).title, "Plain title");
  item.fields.title = { fr: "Pas anglais" };
  assert.throws(() => deliveryVacancy(item), /identity/);
});

test("omits unpublished, future, wrong-model and non-entry objects", () => {
  for (const change of [
    sys => delete sys.publishedAt,
    sys => { sys.publishedAt = "invalid"; },
    sys => { sys.publishedAt = "2099-01-01"; },
    sys => { sys.status = "draft"; },
    sys => { sys.contentType.sys.id = "staff-note"; },
    sys => { sys.type = "Asset"; },
  ]) {
    const item = entry(); change(item.sys);
    assert.equal(deliveryVacancy(item, Date.parse("2026-11-19")), null);
  }
});

test("rejects malformed published identities and impossible closing dates", () => {
  const item = entry("../private");
  assert.throws(() => deliveryVacancy(item), /identity/);
  const invalid = entry(); invalid.fields.closingDate = localized("2026-02-30");
  assert.throws(() => deliveryVacancy(invalid), /closing date/);
});

test("missing optional fields remain empty, without invented vacancy details", () => {
  const item = entry(); item.fields = { title: localized("Role") };
  const job = deliveryVacancy(item);
  assert.equal(job.applicationUrl, null);
  assert.equal(job.deadline, "");
  assert.equal(job.location, "");
  assert.equal(job.bodyHtml, "");
  assert.equal(job.skills.length, 0);
});

test("strips active content, tracking images, handlers, styles and unsafe body links", () => {
  const html = vacancyBody('<script>alert(1)</script><h1>Heading</h1><p onclick="evil()" style="color:red">Hello</p><img src="https://tracker.invalid/x"><iframe src="https://evil.invalid"></iframe><a href="javascript:evil()">bad</a><a href="//evil.invalid">relative</a><a href="https://example.invalid">safe</a>');
  assert.doesNotMatch(html, /script|alert|onclick|style=|<img|<iframe|javascript:|href="\/\//);
  assert.doesNotMatch(html, /<h1>/);
  assert.match(html, /<p>Hello<\/p>/);
  assert.match(html, /href="https:\/\/example.invalid"/);
  assert.match(html, /rel="noopener noreferrer"/);
});

test("application destinations must be absolute credential-free HTTPS URLs", () => {
  for (const url of ["", "javascript:alert(1)", "data:text/html,x", "/apply", "//evil.invalid", "http://example.invalid", "https://user:pass@example.invalid", "https://example.invalid/\nfoo"]) {
    assert.equal(safeApplicationUrl(url), null);
  }
  assert.equal(safeApplicationUrl("https://forms.example.invalid/apply?q=hello"), "https://forms.example.invalid/apply?q=hello");
});

test("request contract is server-authenticated, no-store, read-only and rejects redirects", async () => {
  let calls = 0;
  const page = await deliveryPage(settings(async (url, init) => {
    calls++;
    assert.equal(url.searchParams.get("content_type"), "vacancy");
    assert.equal(url.searchParams.get("order"), "-publishedAt");
    assert.equal(url.searchParams.get("limit"), "10");
    assert.equal(url.searchParams.get("skip"), "0");
    assert.equal(init.method, undefined);
    assert.equal(init.headers["x-delivery-key"], "test-only-not-a-real-key");
    assert.equal(init.cache, "no-store");
    assert.equal(init.redirect, "error");
    assert.equal(init.credentials, "omit");
    assert.ok(init.signal instanceof AbortSignal);
    return response([entry()]);
  }));
  assert.equal(calls, 1);
  assert.equal(page.total, 1);
});

test("loads later pages so filters do not miss roles beyond the first ten", async () => {
  const skips = [];
  const jobs = await deliveryJobs(settings(async url => {
    const skip = Number(url.searchParams.get("skip")); skips.push(skip);
    return skip === 0
      ? response(Array.from({ length: 10 }, (_, i) => entry(`role-${i}`)), 11)
      : response([entry("role-10")], 11, 10);
  }));
  assert.deepEqual(skips, [0, 10]);
  assert.equal(jobs.length, 11);
  assert.equal(jobs[10].slug, "role-10");
});

test("empty responses remain empty; partial pagination never masquerades as success", async () => {
  assert.equal((await deliveryJobs(settings(async () => response([])))).length, 0);
  await assert.rejects(deliveryJobs(settings(async () => response([], 1))), /did not advance/);
  await assert.rejects(deliveryJobs(settings(async () => response([entry(), entry()]))), /duplicate/);
  await assert.rejects(deliveryJobs(settings(async () => response([], 10001))), /supported vacancy limit/);
});

test("slug lookup verifies the returned identity, rejects ambiguity and avoids invalid requests", async () => {
  let calls = 0;
  const options = settings(async url => {
    calls++; assert.equal(url.searchParams.get("slug"), "field-officer");
    return response([entry()]);
  });
  assert.equal((await deliveryJob(options, "field-officer")).slug, "field-officer");
  assert.equal(await deliveryJob(options, "../private"), null);
  assert.equal(calls, 1);
  assert.equal(await deliveryJob(settings(async () => response([entry("other")])), "field-officer"), null);
  await assert.rejects(deliveryJob(settings(async () => response([entry(), entry()])), "field-officer"), /ambiguous/);
});

test("HTTP, network and malformed responses are errors, never fallback vacancies", async () => {
  for (const status of [401, 403, 404, 429, 500]) {
    await assert.rejects(deliveryJobs(settings(async () => new Response("private upstream detail", { status }))), new RegExp(`HTTP ${status}`));
  }
  for (const payload of [{}, { items: [], total: 0, skip: 0, limit: 0 }, { items: [], total: 1.2, skip: 0, limit: 10 }]) {
    await assert.rejects(deliveryJobs(settings(async () => new Response(JSON.stringify(payload)))), /Invalid Careers delivery response/);
  }
  await assert.rejects(deliveryJobs(settings(async () => { throw Error("Network unavailable"); })), /Network unavailable/);
  await assert.rejects(deliveryJobs(settings(async () => new Response("not json"))), /JSON/);
});

test("missing credentials and unsafe endpoints fail before making a request", async () => {
  let calls = 0;
  const options = settings(async () => { calls++; throw Error("Unexpected request"); });
  await assert.rejects(deliveryJobs({ ...options, key: "" }), /required/);
  for (const endpoint of ["http://example.invalid", "https://user:password@example.invalid", "https://example.invalid/?draft=true"]) {
    await assert.rejects(deliveryJobs({ ...options, endpoint }), /HTTPS URL/);
  }
  assert.equal(calls, 0);
});

test("credentials stay in the server-only boundary and UI routes CRM applications to the email form while keeping expired roles closed", () => {
  const api = fs.readFileSync(new URL("../src/lib/careers-api.ts", import.meta.url), "utf8");
  assert.match(api, /import "server-only"/);
  assert.match(api, /websiteDeliveryOptions/);
  assert.match(api, /contentType: "careers"/);
  const config = fs.readFileSync(new URL("../src/lib/website-delivery-config.ts", import.meta.url), "utf8");
  assert.match(config, /import "server-only"/);
  assert.match(config, /process.env.ESOKO_WEBSITE_DELIVERY_KEY/);
  assert.doesNotMatch(api, /NEXT_PUBLIC_|ESOKO_INTERNAL_API_BASE_URL/);
  const view = fs.readFileSync(new URL("../src/components/careers/CareersViews.tsx", import.meta.url), "utf8");
  assert.match(view, /showApplyForm = !\(external && expired\)/);
  assert.match(view, /mode=\{external \? "crm-email" : "api"\}/);
  assert.match(view, /target="_blank" rel="noopener noreferrer"/);
  assert.match(view, /external && expired/);
});
