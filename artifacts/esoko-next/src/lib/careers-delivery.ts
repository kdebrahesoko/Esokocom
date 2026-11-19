import sanitizeHtml from "sanitize-html";
import type { PublicJob } from "./careers";
import { deadlineDate } from "./careers";

type ObjectValue = Record<string, unknown>;
const object = (value: unknown): ObjectValue =>
  value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as ObjectValue : {};
const text = (value: unknown): string => {
  const localized = typeof value === "string" ? value : object(value)["en-US"];
  return typeof localized === "string" ? localized.trim() : "";
};
const validDate = (value: string) => value !== "" && Number.isFinite(Date.parse(value));
const slugPattern = /^[a-zA-Z0-9_-]{1,200}$/;

export function safeApplicationUrl(value: unknown): string | null {
  const input = text(value);
  if (!input || /[\u0000-\u0020\u007f]/.test(input)) return null;
  try {
    const url = new URL(input);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

export function vacancyBody(value: string): string {
  return sanitizeHtml(value, {
    allowedTags: ["p", "br", "strong", "b", "em", "i", "u", "h2", "h3", "h4", "ul", "ol", "li", "blockquote", "a"],
    allowedAttributes: { a: ["href", "title", "rel"] },
    allowedSchemes: ["https", "mailto"],
    allowProtocolRelative: false,
    transformTags: {
      a: (_tag, attributes) => ({
        tagName: "a", attribs: { ...attributes, rel: "noopener noreferrer" },
      }),
    },
  });
}

/** Delivery metadata, rather than editable content fields, proves publication. */
export function deliveryVacancy(value: unknown, now = Date.now(), contentType: "vacancy" | "careers" = "vacancy"): PublicJob | null {
  const entry = object(value);
  const sys = object(entry.sys);
  const model = object(object(sys.contentType).sys);
  if (sys.type !== "Entry" || model.id !== contentType) return null;
  const publishedAt = text(sys.publishedAt);
  if (!validDate(publishedAt) || Date.parse(publishedAt) > now ||
      (sys.status !== undefined && sys.status !== "published" && sys.status !== "Published")) return null;
  const fields = object(entry.fields);
  const slug = text(sys.slug);
  const title = text(fields.title);
  if (!slugPattern.test(slug) || !title) throw new Error("Invalid published vacancy identity.");
  const deadline = text(contentType === "careers" ? fields["closing-date"] : fields.closingDate);
  if (deadline && !deadlineDate(deadline)) throw new Error("Invalid published vacancy closing date.");
  const bodyHtml = vacancyBody(text(fields.body));
  const plain = sanitizeHtml(text(fields.summary) || bodyHtml, {
    allowedTags: [], allowedAttributes: {},
  }).replace(/\s+/g, " ").trim();
  return {
    id: slug, slug, title, department: text(fields.department),
    location: text(fields.location), type: text(contentType === "careers" ? fields["employment-type"] : fields.employmentType),
    about: plain.slice(0, 240), bodyHtml,
    applicationMode: "external", applicationUrl: safeApplicationUrl(contentType === "careers" ? fields["apply-url"] : fields.applyUrl),
    deadline, publishedAt,
    createdAt: validDate(text(sys.createdAt)) ? text(sys.createdAt) : publishedAt,
    updatedAt: validDate(text(sys.updatedAt)) ? text(sys.updatedAt) : publishedAt,
    experience: "", featured: false, responsibilities: [], requirements: [],
    niceToHave: [], skills: [], benefits: [], salaryRange: null,
    applicationQuestions: [], seoTitle: null, seoDescription: plain.slice(0, 200) || title,
    status: "Published",
  };
}

export interface DeliveryOptions {
  endpoint: string;
  key: string;
  fetcher?: typeof fetch;
  contentType?: "vacancy" | "careers";
}

export async function deliveryPage(
  options: DeliveryOptions, skip = 0, slug?: string,
): Promise<{ items: unknown[]; total: number; skip: number; limit: number }> {
  const url = new URL(options.endpoint);
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) {
    throw new Error("Careers delivery endpoint must be an HTTPS URL without credentials, query or fragment.");
  }
  if (!options.key) throw new Error("A server-only delivery key is required for Careers.");
  if (slug !== undefined && !slugPattern.test(slug)) throw new Error("Invalid vacancy slug.");
  url.searchParams.set("content_type", options.contentType ?? "vacancy");
  url.searchParams.set("order", "-publishedAt");
  url.searchParams.set("limit", "10");
  url.searchParams.set("skip", String(skip));
  if (slug !== undefined) url.searchParams.set("slug", slug);
  const response = await (options.fetcher ?? fetch)(url, {
    headers: { Accept: "application/json", "x-delivery-key": options.key },
    cache: "no-store", credentials: "omit", redirect: "error",
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`Careers delivery API returned HTTP ${response.status}.`);
  const data = object(await response.json());
  if (!Array.isArray(data.items) || !Number.isSafeInteger(data.total) ||
      !Number.isSafeInteger(data.skip) || !Number.isSafeInteger(data.limit) ||
      Number(data.total) < 0 || data.skip !== skip || data.limit !== 10 ||
      data.items.length > 10 || data.items.length > Number(data.total) - skip) {
    throw new Error("Invalid Careers delivery response.");
  }
  return { items: data.items, total: Number(data.total), skip, limit: 10 };
}

/** Fetch all pages so search/filter options never silently omit later vacancies. */
export async function deliveryJobs(options: DeliveryOptions): Promise<PublicJob[]> {
  let skip = 0;
  const jobs: PublicJob[] = [];
  const seen = new Set<string>();
  do {
    const page = await deliveryPage(options, skip);
    if (page.total > 10000) throw new Error("Careers delivery response exceeds the supported vacancy limit.");
    if (page.items.length === 0 && skip < page.total) throw new Error("Careers delivery pagination did not advance.");
    for (const item of page.items) {
      const job = deliveryVacancy(item, Date.now(), options.contentType);
      if (!job) continue;
      if (seen.has(job.slug)) throw new Error("Careers delivery returned duplicate vacancy slugs.");
      seen.add(job.slug);
      jobs.push(job);
    }
    skip += page.items.length;
    if (skip >= page.total) return jobs;
  } while (skip < 10000);
  throw new Error("Careers delivery pagination exceeded its safety limit.");
}

export async function deliveryJob(options: DeliveryOptions, slug: string): Promise<PublicJob | null> {
  if (!slugPattern.test(slug)) return null;
  const page = await deliveryPage(options, 0, slug);
  const jobs = page.items.map(item => deliveryVacancy(item, Date.now(), options.contentType)).filter(job => job?.slug === slug);
  if (jobs.length > 1) throw new Error("Careers delivery returned an ambiguous vacancy slug.");
  return jobs[0] ?? null;
}
