import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import app from "../app";

function cmsEntry() {
  const publishedAt = "2025-01-10T12:00:00.000Z";
  return {
    sys: {
      type: "Entry",
      id: "blog-1",
      slug: "market-update",
      publishedAt,
      createdAt: publishedAt,
      updatedAt: publishedAt,
      status: "Published",
      contentType: { sys: { id: "blog" } },
    },
    fields: {
      title: "Market update",
      body: "<p>Article text</p>",
      excerpt: "A short summary",
      categories: "Agriculture",
      tags: ["Markets"],
    },
  };
}

describe("public eCloud website delivery routes", () => {
  beforeEach(() => {
    vi.stubEnv("ESOKO_WEBSITE_DELIVERY_API_URL", "https://cms.example/api/entries");
    vi.stubEnv("ESOKO_WEBSITE_DELIVERY_KEY", "test-only-key");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("returns published Blog entries in the root website API contract without caching", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({
      items: [cmsEntry()],
      total: 1,
      skip: 0,
      limit: 10,
    }), { status: 200, headers: { "content-type": "application/json" } }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await request(app).get("/api/website-delivery/blog?limit=12");

    expect(response.status).toBe(200);
    expect(response.headers["cache-control"]).toBe("no-store");
    expect(response.body).toMatchObject({
      total: 1,
      resources: [{
        slug: "market-update",
        title: "Market update",
        contentType: "Blog",
        body: null,
        categorySlug: "agriculture",
      }],
      categories: [{ slug: "agriculture" }],
      tags: [{ slug: "markets" }],
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, options] = fetchMock.mock.calls[0] as [URL, RequestInit];
    expect(new Headers(options.headers).get("x-delivery-key")).toBe("test-only-key");
  });

  it("keeps the delivery key off error responses and maps upstream failure safely", async () => {
    vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockResolvedValue(new Response("unavailable", { status: 503 })));

    const response = await request(app).get("/api/website-delivery/careers");

    expect(response.status).toBe(502);
    expect(response.body.error).toContain("temporarily unavailable");
    expect(JSON.stringify(response.body)).not.toContain("test-only-key");
  });
});
