import type { MetadataRoute } from "next";

export const STATIC_SITEMAP_PATHS = [
  "/",
  "/company/",
  "/products-services/",
  "/sectors/",
  "/pricing/",
  "/careers/",
  "/resources/",
  "/resources/learn/",
  "/demo/",
  "/weather/",
];

export const CANONICAL_RESOURCE_CATEGORIES = [
  "blog",
  "events",
  "podcasts",
  "webinars",
  "research",
  "customer-stories",
];

export const LEARNING_GUIDE_SLUGS = [
  "complete-broiler-poultry-farming-plan-ghana",
  "complete-pig-farming-learning-programme-ghana",
  "full-layer-poultry-farm-setup-plan",
  "complete-catfish-aquaculture-farming-guide-ghana",
  "complete-tilapia-fish-farming-guide-ghana",
  "complete-tomato-farming-guide-ghana",
];

export type SitemapResource = { type: string; slug: string; updatedAt: string };
export type SitemapJob = { id: string; updatedAt: string };
export type SitemapResourcePage = {
  totalPages: number;
  resources: Array<{ status: string; typeSlug: string; slug: string; updatedAt: string }>;
};

export async function collectSitemapResources(
  type: string,
  getPage: (page: number) => Promise<SitemapResourcePage>,
  publicTypes: Record<string, string>,
): Promise<SitemapResource[]> {
  const found: SitemapResource[] = [];
  for (let page = 1; page <= 834; page++) {
    const result = await getPage(page);
    if (!Number.isSafeInteger(result.totalPages) || result.totalPages < 0 ||
        result.totalPages > 834 || (!result.resources.length && page < result.totalPages)) {
      throw new Error(`Invalid public Resources sitemap pagination for "${type}".`);
    }
    for (const resource of result.resources) {
      const publicType = publicTypes[resource.typeSlug];
      if (resource.status === "Published" && publicType) {
        found.push({ type: publicType, slug: resource.slug, updatedAt: resource.updatedAt });
      }
    }
    if (page >= result.totalPages) return found;
  }
  throw new Error(`Public Resources sitemap exceeded the pagination limit for "${type}".`);
}

function validModifiedDate(value: string): Date | undefined {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

export function buildSitemapEntries(
  siteRoot: string,
  sectors: string[],
  solutions: string[],
  resources: SitemapResource[],
  jobs: SitemapJob[],
): MetadataRoute.Sitemap {
  const url = (path: string) => `${siteRoot.replace(/\/+$/, "")}${path}`;
  const entries: MetadataRoute.Sitemap = [
    ...STATIC_SITEMAP_PATHS.map(path => ({ url: url(path) })),
    ...CANONICAL_RESOURCE_CATEGORIES.map(type => ({ url: url(`/resources/${type}/`) })),
    ...sectors.map(slug => ({ url: url(`/sectors/${encodeURIComponent(slug)}/`) })),
    ...solutions.map(slug => ({ url: url(`/solutions/${encodeURIComponent(slug)}/`) })),
    ...LEARNING_GUIDE_SLUGS.map(slug => ({ url: url(`/resources/learn/${encodeURIComponent(slug)}/`) })),
    ...resources.map(resource => ({
      url: url(`/resources/${resource.type}/${encodeURIComponent(resource.slug)}/`),
      ...(validModifiedDate(resource.updatedAt) ? { lastModified: validModifiedDate(resource.updatedAt) } : {}),
    })),
    ...jobs.map(job => ({
      url: url(`/careers/${encodeURIComponent(job.id)}/`),
      ...(validModifiedDate(job.updatedAt) ? { lastModified: validModifiedDate(job.updatedAt) } : {}),
    })),
  ];
  return [...new Map(entries.map(entry => [entry.url, entry])).values()];
}
