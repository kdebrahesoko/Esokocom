import test from "node:test";
import assert from "node:assert/strict";
import { buildSitemapEntries, CANONICAL_RESOURCE_CATEGORIES, collectSitemapResources } from "../src/lib/sitemap-data.ts";
import { canonicalResourceType } from "../src/lib/resource-canonical.ts";

test("sitemap includes canonical public pages, published content, and current jobs", () => {
  const entries = buildSitemapEntries(
    "https://www.example.test/esoko-next/",
    ["agriculture"],
    ["ai-hub", "marketplace"],
    [
      { type: "blog", slug: "field-data-story", updatedAt: "2026-10-15T12:00:00.000Z" },
      { type: "research", slug: "market-report", updatedAt: "not-a-date" },
    ],
    [{ id: "field-agent", updatedAt: "2026-10-16T12:00:00.000Z" }],
  );
  const urls = entries.map(entry => entry.url);
  assert.ok(urls.includes("https://www.example.test/esoko-next/"));
  assert.ok(urls.includes("https://www.example.test/esoko-next/solutions/ai-hub/"));
  assert.ok(urls.includes("https://www.example.test/esoko-next/resources/blog/field-data-story/"));
  assert.ok(urls.includes("https://www.example.test/esoko-next/resources/research/market-report/"));
  assert.ok(urls.includes("https://www.example.test/esoko-next/careers/field-agent/"));
  assert.ok(!urls.some(url => /\/resources\/(reports|guides)\//.test(url)));
  assert.equal(urls.length, new Set(urls).size);
  assert.equal(CANONICAL_RESOURCE_CATEGORIES.includes("guides"), false);
  assert.equal(canonicalResourceType("reports"), "research");
  assert.equal(canonicalResourceType("guides"), "blog");
  assert.equal(canonicalResourceType("events"), "events");
  assert.equal(entries.find(entry => entry.url.endsWith("/market-report/"))?.lastModified, undefined);
  assert.equal(
    entries.find(entry => entry.url.endsWith("/field-data-story/"))?.lastModified?.toISOString(),
    "2026-10-15T12:00:00.000Z",
  );
});

test("dynamic sitemap collection paginates, excludes drafts, and maps aliases to canonical routes", async () => {
  const requested = [];
  const resources = await collectSitemapResources("research", async page => {
    requested.push(page);
    if (page === 1) return {
      totalPages: 2,
      resources: [
        { status: "Published", typeSlug: "research-report", slug: "report-a", updatedAt: "2026-10-10" },
        { status: "Draft", typeSlug: "research-report", slug: "draft-report", updatedAt: "2026-10-11" },
      ],
    };
    return {
      totalPages: 2,
      resources: [{ status: "Published", typeSlug: "research-report", slug: "report-b", updatedAt: "2026-10-12" }],
    };
  }, { "research-report": "research" });
  assert.deepEqual(requested, [1, 2]);
  assert.deepEqual(resources.map(({ type, slug }) => ({ type, slug })), [
    { type: "research", slug: "report-a" },
    { type: "research", slug: "report-b" },
  ]);
  await assert.rejects(
    () => collectSitemapResources("research", async () => ({ totalPages: 900, resources: [] }), {}),
    /Invalid public Resources sitemap pagination/,
  );
});
