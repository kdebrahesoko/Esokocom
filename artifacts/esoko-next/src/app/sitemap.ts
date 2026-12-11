import type { MetadataRoute } from "next";
import { SECTORS_DATA } from "@/data/sectors";
import { SOLUTIONS_DATA } from "@/data/solutions";
import { publicOrigin } from "@/lib/resource-metadata";
import { isNoindexRuntime, NEXT_BASE_PATH } from "@/lib/site-links";

export const dynamic = "force-dynamic";

const STATIC_PATHS = [
  "/",
  "/company/",
  "/products-services/",
  "/sectors/",
  "/solutions/ai-hub/",
  "/pricing/",
  "/careers/",
  "/resources/",
  "/resources/learn/",
  "/demo/",
  "/weather/",
];

const LEARNING_GUIDE_SLUGS = [
  "complete-broiler-poultry-farming-plan-ghana",
  "complete-pig-farming-learning-programme-ghana",
  "full-layer-poultry-farm-setup-plan",
  "complete-catfish-aquaculture-farming-guide-ghana",
  "complete-tilapia-fish-farming-guide-ghana",
  "complete-tomato-farming-guide-ghana",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (isNoindexRuntime()) {
    return [];
  }

  let origin = "https://www.esoko.com";
  try {
    origin = publicOrigin();
  } catch {
    // Fallback to production origin if ESOKO_PUBLIC_SITE_URL is unset.
  }

  const makeUrl = (p: string) => `${origin}${NEXT_BASE_PATH}${p}`;
  const now = new Date();

  const entries: MetadataRoute.Sitemap = [
    ...STATIC_PATHS.map((p) => ({
      url: makeUrl(p),
      lastModified: now,
      changeFrequency: (p === "/" ? "weekly" : "monthly") as "weekly" | "monthly",
      priority: p === "/" ? 1.0 : 0.8,
    })),
    ...SECTORS_DATA.map((s) => ({
      url: makeUrl(`/sectors/${s.slug}/`),
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...Object.keys(SOLUTIONS_DATA).map((slug) => ({
      url: makeUrl(`/solutions/${slug}/`),
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...LEARNING_GUIDE_SLUGS.map((slug) => ({
      url: makeUrl(`/resources/learn/${slug}/`),
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];

  return entries;
}
