import sanitizeHtml from "sanitize-html";
import { vacancyBody as sanitizedBody } from "./careers-delivery";
import type { ResourceCategory, ResourceDetail, ResourceTag, ListResponse } from "./resources";

type ObjectValue = Record<string, unknown>;
const object = (value: unknown): ObjectValue =>
  value !== null && typeof value === "object" && !Array.isArray(value) ? value as ObjectValue : {};
const localized = (value: unknown): unknown => typeof value === "object" && value !== null && !Array.isArray(value)
  ? object(value)["en-US"] : value;
const text = (value: unknown) => typeof localized(value) === "string" ? (localized(value) as string).trim() : "";
const slugPattern = /^[a-zA-Z0-9_-]{1,200}$/;
const validDate = (value: string) => value !== "" && Number.isFinite(Date.parse(value));
const plain = (value: string) => sanitizeHtml(value, { allowedTags: [], allowedAttributes: {} }).replace(/\s+/g, " ").trim();
const taxonomySlug = (value: string) => value.toLowerCase().normalize("NFKC").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");

function taxonomyNames(value: unknown): string[] {
  const raw = localized(value);
  if (raw == null || raw === "") return [];
  const values = typeof raw === "string" ? raw.split(",") : Array.isArray(raw) ? raw : null;
  if (!values || values.some(v => typeof v !== "string")) throw new Error("Unsupported Blog taxonomy field.");
  return [...new Set(values.map(v => (v as string).trim()).filter(Boolean))];
}

export function blogEntry(value: unknown, now = Date.now()): ResourceDetail | null {
  const entry = object(value), sys = object(entry.sys), fields = object(entry.fields);
  if (sys.type !== "Entry" || object(object(sys.contentType).sys).id !== "blog") return null;
  const publishedAt = text(sys.publishedAt);
  if (!validDate(publishedAt) || Date.parse(publishedAt) > now ||
      (sys.status !== undefined && !["Published", "published"].includes(String(sys.status)))) return null;
  const slug = text(sys.slug), title = plain(text(fields.title)), id = text(sys.id);
  if (!slugPattern.test(slug) || !title || !id) throw new Error("Invalid published Blog identity.");
  const image = text(fields["cover-image"]);
  let featuredImageUrl: string | null = null;
  if (image) {
    let url: URL;
    try { url = new URL(image); } catch { throw new Error("Blog cover image is not a resolved URL."); }
    if (url.protocol !== "https:" || url.username || url.password) throw new Error("Unsafe Blog cover image URL.");
    // The live delivery endpoint resolves the CMS asset ID; never send its key to image hosts.
    featuredImageUrl = url.href;
  }
  const categories = taxonomyNames(fields.categories);
  const categoryName = categories[0] ?? null;
  const categorySlug = categoryName ? taxonomySlug(categoryName) : null;
  const tags: ResourceTag[] = taxonomyNames(fields.tags).map(name => ({
    id: `cms-blog-tag:${taxonomySlug(name)}`, slug: taxonomySlug(name), name,
  }));
  const body = sanitizedBody(text(fields.body));
  return {
    id: `cms-blog:${id}`, slug, title, contentType: "Blog", typeSlug: "blog", status: "Published",
    featured: localized(fields.featured) === true,
    shortDescription: plain(text(fields.excerpt) || text(fields.summary) || body).slice(0, 400) || null,
    featuredImageUrl, body, categoryId: categorySlug ? `cms-blog-category:${categorySlug}` : null,
    categoryName, categorySlug, tags, publishedAt,
    createdAt: validDate(text(sys.createdAt)) ? text(sys.createdAt) : publishedAt,
    updatedAt: validDate(text(sys.updatedAt)) ? text(sys.updatedAt) : publishedAt,
    seoTitle: null, seoDescription: plain(text(fields.excerpt) || text(fields.summary)).slice(0, 200) || null,
    details: null,
  };
}

export interface BlogOptions { endpoint: string; key: string; fetcher?: typeof fetch }
export async function blogEntries(options: BlogOptions, slug?: string): Promise<ResourceDetail[]> {
  const base = new URL(options.endpoint);
  if (base.protocol !== "https:" || base.username || base.password || base.search || base.hash) {
    throw new Error("Website delivery endpoint must be an HTTPS URL without credentials, query or fragment.");
  }
  if (!options.key.trim()) throw new Error("ESOKO_WEBSITE_DELIVERY_KEY is required for Blog.");
  if (slug !== undefined && !slugPattern.test(slug)) return [];
  const resources: ResourceDetail[] = [], seen = new Set<string>();
  let skip = 0;
  do {
    const url = new URL(base);
    url.search = new URLSearchParams({ content_type: "blog", order: "-publishedAt", limit: "10", skip: String(skip),
      ...(slug !== undefined ? { slug } : {}) }).toString();
    const response = await (options.fetcher ?? fetch)(url, {
      headers: { Accept: "application/json", "x-delivery-key": options.key },
      cache: "no-store", credentials: "omit", redirect: "error", signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error(`Blog delivery API returned HTTP ${response.status}.`);
    const page = object(await response.json());
    if (!Array.isArray(page.items) || !Number.isSafeInteger(page.total) ||
        Number(page.total) < 0 || Number(page.total) > 10000 || page.skip !== skip || page.limit !== 10 ||
        page.items.length > 10 || page.items.length > Number(page.total) - skip ||
        (!page.items.length && skip < Number(page.total))) throw new Error("Invalid Blog delivery pagination.");
    for (const item of page.items) {
      const resource = blogEntry(item);
      if (!resource) continue;
      if (seen.has(resource.slug)) throw new Error("Duplicate published Blog slug.");
      seen.add(resource.slug);
      if (slug === undefined || resource.slug === slug) resources.push(resource);
    }
    skip += page.items.length;
    if (skip >= Number(page.total)) return resources;
  } while (skip < 10000);
  throw new Error("Blog delivery pagination exceeded its safety limit.");
}

export function blogTaxonomy(resources: ResourceDetail[]): { categories: ResourceCategory[]; tags: ResourceTag[] } {
  const categories = new Map<string, ResourceCategory>(), tags = new Map<string, ResourceTag>();
  for (const r of resources) {
    if (r.categorySlug && r.categoryName && r.categoryId != null) categories.set(r.categorySlug, {
      id: r.categoryId, slug: r.categorySlug, name: r.categoryName, description: null,
    });
    for (const tag of r.tags) tags.set(tag.slug, tag);
  }
  return { categories: [...categories.values()], tags: [...tags.values()] };
}

export function resourcePage(resources: ResourceDetail[] | ListResponse["resources"], search: Record<string, string | string[] | undefined>): ListResponse {
  const first = (name: string) => (Array.isArray(search[name]) ? search[name][0] : search[name] ?? "").trim().slice(0, 200);
  const query = first("search").toLowerCase();
  const filtered = resources.filter(r => (!query || `${r.title} ${r.shortDescription ?? ""} ${plain(r.body ?? "")}`.toLowerCase().includes(query)) &&
    (!first("category") || r.categorySlug === first("category")) &&
    (!first("tag") || r.tags.some(t => t.slug === first("tag"))))
    .sort((a, b) => Date.parse(b.publishedAt ?? b.createdAt) - Date.parse(a.publishedAt ?? a.createdAt) || a.slug.localeCompare(b.slug));
  const requested = Number(first("page")), page = Number.isSafeInteger(requested) && requested > 0 ? Math.min(requested, 10000) : 1;
  return { resources: filtered.slice((page - 1) * 12, page * 12), total: filtered.length, page, limit: 12, totalPages: Math.ceil(filtered.length / 12) };
}
