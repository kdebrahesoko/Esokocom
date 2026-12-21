const DEFAULT_DELIVERY_ENDPOINT =
  "https://qa-content-api.esoko.com/api/v1/delivery/esoko-website/master/entries";
const SLUG_PATTERN = /^[a-zA-Z0-9_-]{1,200}$/;
const MAX_ENTRIES = 10_000;
const PAGE_SIZE = 10;

type ObjectValue = Record<string, unknown>;

export interface WebsiteBlogResource {
  id: string;
  title: string;
  slug: string;
  contentType: "Blog";
  typeSlug: "blog";
  status: "Published";
  featured: boolean;
  shortDescription: string | null;
  featuredImageUrl: string | null;
  body: string | null;
  categoryId: string | null;
  categoryName: string | null;
  categorySlug: string | null;
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
  tags: Array<{ id: string; name: string; slug: string }>;
  seoTitle: string | null;
  seoDescription: string | null;
  details: null;
}

export interface WebsiteCareer {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  bodyHtml: string;
  location: string | null;
  employmentType: "Full-time" | "Part-time" | "Contract" | "Internship" | null;
  closingDate: string | null;
  applyUrl: string | null;
  publishedAt: string;
}

export interface WebsiteTaxonomy {
  categories: Array<{ id: string; name: string; slug: string; description: null }>;
  tags: Array<{ id: string; name: string; slug: string }>;
}

const object = (value: unknown): ObjectValue =>
  value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as ObjectValue
    : {};

function localized(value: unknown): unknown {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return value;
  const record = object(value);
  return record["en-US"] ?? record["en"] ?? value;
}

function text(value: unknown): string {
  const resolved = localized(value);
  return typeof resolved === "string" ? resolved.trim() : "";
}

function stripMarkup(value: string): string {
  return value.replace(/<[^>]*>/g, " ").replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, "\"").replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, " ").trim();
}

function taxonomyValues(value: unknown): string[] {
  const resolved = localized(value);
  if (resolved == null || resolved === "") return [];
  const values = typeof resolved === "string"
    ? resolved.split(",")
    : Array.isArray(resolved) ? resolved : [];
  if (values.some(item => typeof item !== "string")) {
    throw new Error("Unsupported eCloud taxonomy value.");
  }
  return [...new Set(values.map(item => (item as string).trim()).filter(Boolean))];
}

function taxonomySlug(value: string): string {
  return value.toLowerCase().normalize("NFKC")
    .replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
}

function resolvedImage(value: unknown): string | null {
  let input = text(value);
  if (!input) {
    const record = object(localized(value));
    input = text(record.url) || text(object(record.file).url);
  }
  if (!input) return null;
  try {
    const url = new URL(input);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

function isPublishedEntry(entry: ObjectValue, contentType: "blog" | "careers"): boolean {
  const sys = object(entry.sys);
  const contentId = object(object(sys.contentType).sys).id;
  const publishedAt = text(sys.publishedAt);
  if (sys.type !== "Entry" || contentId !== contentType || !publishedAt ||
      !Number.isFinite(Date.parse(publishedAt)) || Date.parse(publishedAt) > Date.now()) return false;
  return sys.status === undefined || ["Published", "published"].includes(String(sys.status));
}

function requiredIdentity(entry: ObjectValue, contentType: "blog" | "careers") {
  const sys = object(entry.sys);
  const fields = object(entry.fields);
  const id = text(sys.id);
  const slug = text(sys.slug);
  const title = stripMarkup(text(fields.title));
  if (!id || !SLUG_PATTERN.test(slug) || !title) {
    throw new Error(`Invalid published eCloud ${contentType} identity.`);
  }
  return { sys, fields, id, slug, title, publishedAt: text(sys.publishedAt) };
}

export function mapWebsiteBlogEntry(value: unknown): WebsiteBlogResource | null {
  const entry = object(value);
  if (!isPublishedEntry(entry, "blog")) return null;
  const { sys, fields, id, slug, title, publishedAt } = requiredIdentity(entry, "blog");
  const categoryName = taxonomyValues(fields.categories)[0] ?? null;
  const categorySlug = categoryName ? taxonomySlug(categoryName) : null;
  const tags = taxonomyValues(fields.tags).map(name => ({
    id: `ecloud-blog-tag:${taxonomySlug(name)}`,
    name,
    slug: taxonomySlug(name),
  }));
  const excerpt = stripMarkup(text(fields.excerpt) || text(fields.summary));
  const createdAt = text(sys.createdAt);
  const updatedAt = text(sys.updatedAt);
  return {
    id: `ecloud-blog:${id}`,
    title,
    slug,
    contentType: "Blog",
    typeSlug: "blog",
    status: "Published",
    featured: localized(fields.featured) === true,
    shortDescription: excerpt || null,
    featuredImageUrl: resolvedImage(fields["cover-image"]),
    body: text(fields.body) || null,
    categoryId: categorySlug ? `ecloud-blog-category:${categorySlug}` : null,
    categoryName,
    categorySlug,
    publishedAt,
    createdAt: Number.isFinite(Date.parse(createdAt)) ? createdAt : publishedAt,
    updatedAt: Number.isFinite(Date.parse(updatedAt)) ? updatedAt : publishedAt,
    tags,
    seoTitle: null,
    seoDescription: excerpt || null,
    details: null,
  };
}

const employmentTypes: Record<string, WebsiteCareer["employmentType"]> = {
  "full-time": "Full-time",
  "part-time": "Part-time",
  contract: "Contract",
  internship: "Internship",
};

function safeHttpsUrl(value: unknown): string | null {
  const input = text(value);
  if (!input || /[\u0000-\u0020\u007f]/.test(input)) return null;
  try {
    const url = new URL(input);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

export function mapWebsiteCareerEntry(value: unknown): WebsiteCareer | null {
  const entry = object(value);
  if (!isPublishedEntry(entry, "careers")) return null;
  const { sys, fields, id, slug, title, publishedAt } = requiredIdentity(entry, "careers");
  const rawType = text(fields["employment-type"]).toLowerCase();
  const rawClosingDate = text(fields["closing-date"]);
  return {
    id: `ecloud-career:${id}`,
    slug,
    title,
    summary: stripMarkup(text(fields.summary)) || null,
    bodyHtml: text(fields.body),
    location: text(fields.location) || null,
    employmentType: employmentTypes[rawType] ?? null,
    closingDate: rawClosingDate || null,
    applyUrl: safeHttpsUrl(fields["apply-url"]),
    publishedAt,
  };
}

export function websiteTaxonomy(entries: WebsiteBlogResource[]): WebsiteTaxonomy {
  const categories = new Map<string, WebsiteTaxonomy["categories"][number]>();
  const tags = new Map<string, WebsiteTaxonomy["tags"][number]>();
  for (const entry of entries) {
    if (entry.categoryName && entry.categorySlug && entry.categoryId) {
      categories.set(entry.categorySlug, {
        id: entry.categoryId,
        name: entry.categoryName,
        slug: entry.categorySlug,
        description: null,
      });
    }
    for (const tag of entry.tags) tags.set(tag.slug, tag);
  }
  return { categories: [...categories.values()], tags: [...tags.values()] };
}

export interface WebsiteDeliveryOptions {
  endpoint?: string;
  key?: string;
  fetcher?: typeof fetch;
}

export async function fetchWebsiteEntries(
  contentType: "blog" | "careers",
  options: WebsiteDeliveryOptions = {},
): Promise<unknown[]> {
  const endpoint = options.endpoint ?? process.env.ESOKO_WEBSITE_DELIVERY_API_URL ?? DEFAULT_DELIVERY_ENDPOINT;
  const key = options.key ?? process.env.ESOKO_WEBSITE_DELIVERY_KEY ?? "";
  const fetcher = options.fetcher ?? fetch;
  let base: URL;
  try {
    base = new URL(endpoint);
  } catch {
    throw new Error("Invalid eCloud delivery endpoint.");
  }
  if (base.protocol !== "https:" || base.username || base.password || base.search || base.hash) {
    throw new Error("eCloud delivery endpoint must be HTTPS without credentials, query or fragment.");
  }
  if (!key.trim()) throw new Error("eCloud delivery key is not configured.");

  const entries: unknown[] = [];
  let skip = 0;
  do {
    const url = new URL(base);
    url.search = new URLSearchParams({
      content_type: contentType,
      order: "-publishedAt",
      limit: String(PAGE_SIZE),
      skip: String(skip),
    }).toString();
    const response = await fetcher(url, {
      headers: { Accept: "application/json", "x-delivery-key": key },
      cache: "no-store",
      credentials: "omit",
      redirect: "error",
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) throw new Error(`eCloud delivery API returned HTTP ${response.status}.`);
    const page = object(await response.json());
    if (!Array.isArray(page.items) || !Number.isSafeInteger(page.total) ||
        Number(page.total) < 0 || Number(page.total) > MAX_ENTRIES ||
        page.skip !== skip || page.limit !== PAGE_SIZE ||
        page.items.length > PAGE_SIZE || page.items.length > Number(page.total) - skip ||
        (!page.items.length && skip < Number(page.total))) {
      throw new Error("Invalid eCloud delivery pagination.");
    }
    entries.push(...page.items);
    skip += page.items.length;
    if (skip >= Number(page.total)) return entries;
  } while (skip < MAX_ENTRIES);
  throw new Error("eCloud delivery pagination exceeded its safety limit.");
}

export async function getWebsiteBlogs(options: WebsiteDeliveryOptions = {}): Promise<WebsiteBlogResource[]> {
  const mapped = (await fetchWebsiteEntries("blog", options))
    .map(mapWebsiteBlogEntry).filter((entry): entry is WebsiteBlogResource => entry !== null);
  mapped.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt) || a.slug.localeCompare(b.slug));
  const seen = new Set<string>();
  for (const entry of mapped) {
    if (seen.has(entry.slug)) throw new Error("eCloud Blog returned duplicate published slugs.");
    seen.add(entry.slug);
  }
  return mapped;
}

export async function getWebsiteCareers(options: WebsiteDeliveryOptions = {}): Promise<WebsiteCareer[]> {
  const mapped = (await fetchWebsiteEntries("careers", options))
    .map(mapWebsiteCareerEntry).filter((entry): entry is WebsiteCareer => entry !== null);
  mapped.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt) || a.slug.localeCompare(b.slug));
  const seen = new Set<string>();
  for (const entry of mapped) {
    if (seen.has(entry.slug)) throw new Error("eCloud Careers returned duplicate published slugs.");
    seen.add(entry.slug);
  }
  return mapped;
}
