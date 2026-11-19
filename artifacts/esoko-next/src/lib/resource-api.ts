import "server-only";
import { cache } from "react";
import type { ListResponse, ResourceCategory, ResourceDetail, ResourceTag } from "./resources";
import { PUBLIC_TYPE_TO_API } from "./resources";
import { isPublicType } from "./resource-urls";
import { blogEntries, blogTaxonomy, resourcePage } from "./blog-delivery";
import { websiteDeliveryOptions } from "./website-delivery-config";

const getBlogs = cache(() => blogEntries(websiteDeliveryOptions()));

const REVALIDATE_SECONDS = 60;

function apiUrl(path: string): string {
  const base = process.env.ESOKO_INTERNAL_API_BASE_URL;
  if (!base) throw new Error("ESOKO_INTERNAL_API_BASE_URL must be configured for server-side Resources.");
  const url = new URL(base);
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) {
    throw new Error("The internal API base must be an HTTP(S) URL without credentials.");
  }
  return new URL(path, base.endsWith("/") ? base : `${base}/`).href;
}

async function request<T>(path: string, live = false): Promise<T | null> {
  const response = await fetch(apiUrl(path), {
    ...(live ? { cache: "no-store" as const } : { next: { revalidate: REVALIDATE_SECONDS } }),
    credentials: "omit",
    redirect: "error",
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(15_000),
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Public Resources API returned HTTP ${response.status}.`);
  return response.json() as Promise<T>;
}

export type ResourceSearch = Record<string, string | string[] | undefined>;
export function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

export function listingQuery(search: ResourceSearch, type?: string): URLSearchParams {
  const q = new URLSearchParams({ limit: "12" });
  const page = Number(first(search.page));
  q.set("page", String(Number.isSafeInteger(page) && page > 0 ? Math.min(page, 10000) : 1));
  for (const name of ["search", "category", "tag"]) {
    const value = first(search[name]).trim().slice(0, 200);
    if (value) q.set(name, value);
  }
  if (type === "webinars" && ["upcoming", "live", "on-demand"].includes(first(search.webinarStatus))) {
    q.set("webinarStatus", first(search.webinarStatus));
  }
  return q;
}

async function getInternalResources(search: ResourceSearch, type?: string): Promise<ListResponse> {
  const apiType = type ? PUBLIC_TYPE_TO_API[type] : undefined;
  if (type && !isPublicType(type)) throw new Error("Unknown public resource type.");
  const path = `resources${apiType ? `/${apiType}` : ""}?${listingQuery(search, type)}`;
  // Content cache refreshes on a timer; live membership prevents stale unpublished cards.
  const [cached, live] = await Promise.all([
    request<ListResponse>(path),
    request<ListResponse>(path, true),
  ]);
  if (!cached || !live || !Array.isArray(live.resources) || !Array.isArray(cached.resources)) {
    throw new Error("Invalid public Resources listing response.");
  }
  const current = new Map(live.resources.filter(r => r.status === "Published").map(r => [r.id, r]));
  return {
    ...live,
    resources: cached.resources.filter(r =>
      r.status === "Published" && current.get(r.id)?.slug === r.slug,
    ),
  };
}

export async function getResources(search: ResourceSearch, type?: string): Promise<ListResponse> {
  if (type && !isPublicType(type)) throw new Error("Unknown public resource type.");
  if (type && PUBLIC_TYPE_TO_API[type] === "blog") return resourcePage(await getBlogs(), search);
  if (type) return getInternalResources(search, type);
  // Replace the old Blog source, not the other resource types. Merge before
  // filtering/pagination so Blog cards, featured content and totals stay consistent.
  const [blogs, internal] = await Promise.all([getBlogs(), allOtherResources()]);
  return resourcePage([...blogs, ...internal], search);
}

async function allOtherResources() {
  const resources: ListResponse["resources"] = [];
  const seen = new Set<number | string>();
  for (let page = 1; page <= 834; page++) {
    const data = await getInternalResources({ page: String(page) });
    if (!Number.isSafeInteger(data.totalPages) || data.totalPages < 0 || data.totalPages > 834 ||
        (!data.resources.length && page < data.totalPages)) throw new Error("Invalid internal Resources pagination.");
    for (const r of data.resources) {
      if (r.typeSlug === "blog") continue;
      if (seen.has(r.id)) throw new Error("Duplicate internal resource identity.");
      seen.add(r.id); resources.push(r);
    }
    if (page >= data.totalPages) return resources;
  }
  throw new Error("Internal Resources pagination exceeded its safety limit.");
}

// React cache is request-scoped: metadata and the page share the same publication check.
export const getResource = cache(async (type: string, slug: string): Promise<ResourceDetail | null> => {
  const apiType = PUBLIC_TYPE_TO_API[type];
  if (!isPublicType(type)) return null;
  if (apiType === "blog") return (await blogEntries(websiteDeliveryOptions(), slug))[0] ?? null;
  const path = `resources/${apiType}/${encodeURIComponent(slug)}`;
  const live = await request<{ resource: ResourceDetail }>(path, true);
  if (!live || live.resource?.status !== "Published") return null;
  const cached = await request<{ resource: ResourceDetail }>(path);
  if (!cached || cached.resource?.status !== "Published" || cached.resource.id !== live.resource.id) {
    return live.resource;
  }
  return cached.resource;
});

export async function getTaxonomy(type?: string) {
  const [categories, tags, blogs] = await Promise.all([
    request<{ categories: ResourceCategory[] }>("resource-categories"),
    request<{ tags: ResourceTag[] }>("resource-tags"),
    type && PUBLIC_TYPE_TO_API[type] !== "blog" ? [] : getBlogs(),
  ]);
  if (!categories || !tags) throw new Error("Public Resources taxonomy unavailable.");
  const cms = blogTaxonomy(blogs);
  const merge = <T extends { slug: string }>(existing: T[], added: T[]) =>
    [...new Map([...added, ...existing].map(value => [value.slug, value])).values()];
  return { categories: merge(categories.categories, cms.categories), tags: merge(tags.tags, cms.tags) };
}

export async function getAdjacent(type: string, slug: string) {
  type Adjacent = { title: string; slug: string };
  if (PUBLIC_TYPE_TO_API[type] === "blog") {
    const blogs = await getBlogs(), index = blogs.findIndex(r => r.slug === slug);
    const adjacent = (r: ResourceDetail | undefined): Adjacent | null => r ? { title: r.title, slug: r.slug } : null;
    return { prev: index >= 0 ? adjacent(blogs[index - 1]) : null, next: index >= 0 ? adjacent(blogs[index + 1]) : null };
  }
  return request<{ prev: Adjacent | null; next: Adjacent | null }>(
    `resources/${PUBLIC_TYPE_TO_API[type]}/${encodeURIComponent(slug)}/adjacent`, true,
  );
}
