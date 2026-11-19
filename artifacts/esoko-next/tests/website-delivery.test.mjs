import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { createRequire } from "node:module";
import { deadlineDate } from "../src/lib/careers.ts";

const require = createRequire(new URL("../package.json", import.meta.url));
const ts = require("typescript");
function load(name, imports = {}, globals = {}) {
  const exports = {};
  const source = fs.readFileSync(new URL(`../src/lib/${name}.ts`, import.meta.url), "utf8");
  vm.runInNewContext(ts.transpileModule(source, { compilerOptions: {
    target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, esModuleInterop: true,
  } }).outputText, { exports, URL, URLSearchParams, AbortSignal,
    process: { env: {} }, fetch: () => { throw Error("No real requests allowed."); }, ...globals,
    require: name => {
      if (Object.hasOwn(imports, name)) return imports[name];
      if (name === "sanitize-html") return require(name);
      throw Error(`Unexpected import ${name}`);
    },
  });
  return exports;
}
const careers = load("careers-delivery", { "./careers": { deadlineDate } });
const blog = load("blog-delivery", { "./careers-delivery": careers });
const loc = value => ({ "en-US": value });
function entry(model = "blog", slug = "field-story") {
  return { sys: { id: `cms-${slug}`, slug, type: "Entry", contentType: { sys: { id: model } },
    publishedAt: "2026-01-01T10:00:00Z" },
    fields: { title: loc("A field story"), body: loc("<p>Agricultural research.</p>"),
      excerpt: loc("Read our research."), featured: loc(true), tags: loc("Blog, Research"),
      "cover-image": loc("https://images.example.invalid/field.png"),
      categories: loc("Technology"), location: loc("Ghana Remote"), "employment-type": loc("Contract"),
      "closing-date": loc("2099-12-31"), "apply-url": loc(null) } };
}
const response = (items, total = items.length, skip = 0) => new Response(JSON.stringify({ items, total, skip, limit: 10 }));
const options = fetcher => ({ endpoint: "https://content.example.invalid/entries", key: "test-only-placeholder", fetcher });

test("new careers model maps hyphenated fields and absent application links without internal fallback", async () => {
  const role = entry("careers", "field-officer");
  const mapped = careers.deliveryVacancy(role, Date.now(), "careers");
  assert.equal(mapped.type, "Contract"); assert.equal(mapped.deadline, "2099-12-31");
  assert.equal(mapped.location, "Ghana Remote"); assert.equal(mapped.applicationUrl, null);
  assert.equal(mapped.applicationMode, "external");
  assert.equal(careers.deliveryVacancy(role), null);
  role.fields["apply-url"] = loc("https://example.invalid/apply");
  const result = await careers.deliveryJobs({ ...options(async url => {
    assert.equal(url.searchParams.get("content_type"), "careers"); return response([role]);
  }), contentType: "careers" });
  assert.equal(result[0].applicationUrl, "https://example.invalid/apply");
});

test("new careers closing dates and unsafe application URLs remain validated", () => {
  const role = entry("careers"); role.fields["closing-date"] = loc("2026-02-30");
  assert.throws(() => careers.deliveryVacancy(role, Date.now(), "careers"), /closing date/);
  role.fields["closing-date"] = loc(null); role.fields["apply-url"] = loc("javascript:evil()");
  assert.equal(careers.deliveryVacancy(role, Date.now(), "careers").applicationUrl, null);
});

test("Blog maps localized public fields, image, featured, taxonomy and namespaced CMS identity", () => {
  const item = blog.blogEntry(entry());
  assert.equal(item.id, "cms-blog:cms-field-story");
  assert.equal(item.typeSlug, "blog"); assert.equal(item.featured, true);
  assert.equal(item.featuredImageUrl, "https://images.example.invalid/field.png");
  assert.equal(item.categorySlug, "technology");
  assert.equal(item.tags.map(t => t.slug).join(","), "blog,research");
  assert.equal(item.body, "<p>Agricultural research.</p>");
  assert.equal(item.status, "Published");
});

test("Blog never exposes unpublished, future, wrong-model or non-entry data", () => {
  for (const change of [
    x => delete x.sys.publishedAt, x => x.sys.publishedAt = "bad",
    x => x.sys.publishedAt = "2099-12-31", x => x.sys.status = "draft",
    x => x.sys.contentType.sys.id = "careers", x => x.sys.type = "Asset",
  ]) { const item = entry(); change(item); assert.equal(blog.blogEntry(item), null); }
});

test("Blog validates title/slug/id and does not guess unresolved asset IDs or unsafe image URLs", () => {
  for (const change of [
    x => x.sys.slug = "../private", x => delete x.sys.id,
    x => x.fields.title = { fr: "Titre" },
    x => x.fields["cover-image"] = loc("asset-not-resolved"),
    x => x.fields["cover-image"] = loc("javascript:evil()"),
    x => x.fields["cover-image"] = loc("https://user:pass@example.invalid/image.png"),
  ]) { const item = entry(); change(item); assert.throws(() => blog.blogEntry(item)); }
});

test("Blog optional fields stay empty and rich text is stripped of active content and inline styles", () => {
  const item = entry(); item.fields = { title: loc("Story"), body: loc('<p style="color:red" onclick="evil()">Safe</p><script>secret()</script><iframe src="https://evil.invalid"></iframe><a href="javascript:evil()">link</a>') };
  const result = blog.blogEntry(item);
  assert.equal(result.featuredImageUrl, null); assert.equal(result.categoryId, null);
  assert.equal(result.tags.length, 0); assert.equal(result.featured, false);
  assert.doesNotMatch(result.body, /style|onclick|script|secret|iframe|javascript/);
});

test("Blog uses read-only server headers, bounded pagination and exact slug lookups", async () => {
  let calls = 0;
  const opts = options(async (url, init) => {
    calls++; assert.equal(init.cache, "no-store"); assert.equal(init.redirect, "error");
    assert.equal(init.credentials, "omit"); assert.equal(init.method, undefined);
    assert.equal(init.headers["x-delivery-key"], opts.key);
    assert.equal(url.searchParams.get("content_type"), "blog");
    assert.equal(url.searchParams.has("key"), false);
    const skip = Number(url.searchParams.get("skip"));
    return response(Array.from({ length: skip ? 1 : 10 }, (_, i) => entry("blog", `story-${skip+i}`)), 11, skip);
  });
  assert.equal((await blog.blogEntries(opts)).length, 11); assert.equal(calls, 2);
  assert.equal((await blog.blogEntries(options(async url => {
    assert.equal(url.searchParams.get("slug"), "field-story"); return response([entry()]);
  }), "field-story"))[0].slug, "field-story");
  assert.equal((await blog.blogEntries(options(async () => { throw Error("must not call"); }), "../private")).length, 0);
  assert.equal((await blog.blogEntries(options(async () => response([entry("blog", "other")])), "field-story")).length, 0);
});

test("Blog failures cannot become fake empty lists or leak upstream error bodies", async () => {
  for (const status of [401, 403, 404, 429, 500]) {
    await assert.rejects(blog.blogEntries(options(async () => new Response("private error content", { status }))), new RegExp(`^Error: Blog delivery API returned HTTP ${status}\\.$`));
  }
  for (const payload of [{}, { items: [], total: 1, skip: 0, limit: 10 },
    { items: [], total: 0, skip: 0, limit: 12 }, { items: [], total: 10001, skip: 0, limit: 10 }]) {
    await assert.rejects(blog.blogEntries(options(async () => new Response(JSON.stringify(payload)))), /pagination/);
  }
  await assert.rejects(blog.blogEntries(options(async () => response([entry(), entry()]))), /Duplicate/);
  await assert.rejects(blog.blogEntries({ ...options(async () => { throw Error("Must not call"); }), key: "" }), /required/);
  await assert.rejects(blog.blogEntries({ ...options(async () => { throw Error("Must not call"); }), endpoint: "http://example.invalid" }), /HTTPS/);
});

test("Blog filtering, 12-item pagination, totals, and derived taxonomy use real content", () => {
  const resources = Array.from({ length: 14 }, (_, i) => blog.blogEntry(entry("blog", `story-${i}`)));
  assert.equal(blog.resourcePage(resources, {}).resources.length, 12);
  const second = blog.resourcePage(resources, { page: "2" });
  assert.equal(second.total, 14); assert.equal(second.totalPages, 2); assert.equal(second.resources.length, 2);
  assert.equal(blog.resourcePage(resources, { search: "missing" }).total, 0);
  assert.equal(blog.resourcePage(resources, { category: "technology", tag: "research" }).total, 14);
  assert.equal(blog.resourcePage(resources, { category: "unknown" }).total, 0);
  assert.equal(blog.resourcePage(resources, { page: "-1" }).page, 1);
  const taxonomy = blog.blogTaxonomy(resources);
  assert.equal(taxonomy.tags.length, 2); assert.equal(taxonomy.categories.length, 1);
});

test("resource routing swaps Blog and its Guides alias but preserves other source paths and guards", async () => {
  const calls = [];
  const cmsBlog = blog.blogEntry(entry());
  const internal = { ...cmsBlog, id: 3, typeSlug: "event", slug: "event-one" };
  const staleBlog = { ...cmsBlog, id: 4, slug: "old-blog" };
  const api = load("resource-api", {
    "server-only": {}, react: { cache: fn => fn },
    "./resources": { PUBLIC_TYPE_TO_API: { blog: "blog", guides: "blog", events: "event" } },
    "./resource-urls": { isPublicType: type => ["blog","guides","events"].includes(type) },
    "./blog-delivery": { ...blog, blogEntries: async (_options, slug) => !slug || slug === cmsBlog.slug ? [cmsBlog] : [] },
    "./website-delivery-config": { websiteDeliveryOptions: () => ({}) },
  }, {
    process: { env: { ESOKO_INTERNAL_API_BASE_URL: "http://internal.example.invalid/api/" } },
    fetch: async url => {
      calls.push(String(url));
      const path = new URL(url).pathname;
      if (path.endsWith("resource-categories")) return new Response('{"categories":[]}');
      if (path.endsWith("resource-tags")) return new Response('{"tags":[]}');
      if (path.endsWith("/event/event-one")) return new Response(JSON.stringify({ resource: internal }));
      return new Response(JSON.stringify({ resources: path.endsWith("/event") ? [internal] : [internal, staleBlog], total: 2, totalPages: 1, page: 1, limit: 12 }));
    },
  });
  assert.equal((await api.getResources({}, "blog")).resources[0].id, cmsBlog.id);
  assert.equal((await api.getResources({}, "guides")).total, 1); assert.equal(calls.length, 0);
  const all = await api.getResources({});
  assert.equal(all.total, 2); assert.equal(all.resources.some(r => r.slug === "old-blog"), false);
  assert.equal((await api.getResources({}, "events")).resources[0].id, 3);
  assert.equal((await api.getResource("events", "event-one")).id, 3);
  assert.equal((await api.getResource("blog", cmsBlog.slug)).id, cmsBlog.id);
  assert.equal(await api.getResource("blog", "missing"), null);
  assert.equal((await api.getAdjacent("blog", cmsBlog.slug)).next, null);
  assert.equal((await api.getTaxonomy("events")).tags.length, 0);
  assert.equal((await api.getTaxonomy("blog")).tags.length, 2);
  await assert.rejects(api.getResources({}, "private"), /Unknown/);
  assert.equal(calls.some(url => /resources\/blog/.test(url)), false);
});
