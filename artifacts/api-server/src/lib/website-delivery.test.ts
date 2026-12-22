import { describe, expect, it, vi } from "vitest";
import {
  fetchWebsiteEntries,
  mapWebsiteBlogEntry,
  mapWebsiteCareerEntry,
  websiteTaxonomy,
} from "./website-delivery";

const publishedAt = "2025-01-10T12:00:00.000Z";

function entry(contentType: "blog" | "careers", fields: Record<string, unknown>, overrides: Record<string, unknown> = {}) {
  return {
    sys: {
      type: "Entry",
      id: `${contentType}-id-1`,
      slug: `${contentType}-slug`,
      publishedAt,
      createdAt: publishedAt,
      updatedAt: publishedAt,
      status: "Published",
      contentType: { sys: { id: contentType } },
      ...overrides,
    },
    fields,
  };
}

describe("website eCloud delivery", () => {
  it("maps only published Blog entries and retains CMS taxonomy", () => {
    const published = mapWebsiteBlogEntry(entry("blog", {
      title: { "en-US": "Market update" },
      body: "<p>Body</p>",
      excerpt: "A short summary",
      "cover-image": "https://images.example/cover.jpg",
      categories: "Agriculture",
      tags: ["Markets", "Ghana"],
      featured: true,
    }));
    const draft = mapWebsiteBlogEntry(entry("blog", { title: "Draft" }, { status: "Draft" }));
    const future = mapWebsiteBlogEntry(entry("blog", { title: "Future" }, { publishedAt: "2999-01-01T00:00:00Z" }));

    expect(published).toMatchObject({
      id: "ecloud-blog:blog-id-1",
      title: "Market update",
      slug: "blog-slug",
      contentType: "Blog",
      status: "Published",
      featured: true,
      shortDescription: "A short summary",
      categorySlug: "agriculture",
      tags: [{ slug: "markets" }, { slug: "ghana" }],
    });
    expect(draft).toBeNull();
    expect(future).toBeNull();
    expect(websiteTaxonomy(published ? [published] : []).categories).toEqual([
      expect.objectContaining({ name: "Agriculture", slug: "agriculture" }),
    ]);
  });

  it("maps Careers fields and rejects unsafe external application URLs", () => {
    const safe = mapWebsiteCareerEntry(entry("careers", {
      title: "Field Agent",
      summary: "Support local teams",
      body: "<p>Role details</p>",
      location: "Tamale",
      "employment-type": "Full-time",
      "closing-date": "2026-12-31",
      "apply-url": "https://jobs.example/apply",
    }));
    const unsafe = mapWebsiteCareerEntry(entry("careers", {
      title: "Field Agent",
      "apply-url": "javascript:alert(1)",
    }));

    expect(safe).toMatchObject({
      slug: "careers-slug",
      title: "Field Agent",
      employmentType: "Full-time",
      closingDate: "2026-12-31",
      applyUrl: "https://jobs.example/apply",
    });
    expect(unsafe?.applyUrl).toBeNull();
  });

  it("requests pages with server-only credentials and validates pagination", async () => {
    const fetcher = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({
        items: Array.from({ length: 10 }, (_, index) => ({ id: `entry-${index}` })),
        total: 11,
        skip: 0,
        limit: 10,
      }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        items: [{ id: "last" }],
        total: 11,
        skip: 10,
        limit: 10,
      }), { status: 200 }));

    const items = await fetchWebsiteEntries("blog", {
      endpoint: "https://cms.example/api/entries",
      key: "test-only",
      fetcher,
    });

    expect(items).toHaveLength(11);
    expect(items[0]).toEqual({ id: "entry-0" });
    expect(items[10]).toEqual({ id: "last" });
    expect(fetcher).toHaveBeenCalledTimes(2);
    const [firstUrl, firstOptions] = fetcher.mock.calls[0] as [URL, RequestInit];
    const [lastUrl] = fetcher.mock.calls[1] as [URL, RequestInit];
    expect(firstUrl.searchParams.get("content_type")).toBe("blog");
    expect(firstUrl.searchParams.get("skip")).toBe("0");
    expect(lastUrl.searchParams.get("skip")).toBe("10");
    expect(new Headers(firstOptions.headers).get("x-delivery-key")).toBe("test-only");
    expect(firstOptions.cache).toBe("no-store");
    expect(firstOptions.redirect).toBe("error");
  });

  it("rejects non-HTTPS endpoints without issuing a request", async () => {
    const fetcher = vi.fn();
    await expect(fetchWebsiteEntries("careers", {
      endpoint: "http://cms.example/api/entries",
      key: "test-only",
      fetcher,
    })).rejects.toThrow("must be HTTPS");
    expect(fetcher).not.toHaveBeenCalled();
  });
});
