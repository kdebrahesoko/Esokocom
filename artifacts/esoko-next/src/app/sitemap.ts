import type { MetadataRoute } from "next";
import { SECTORS_DATA } from "@/data/sectors";
import { SOLUTIONS_DATA } from "@/data/solutions";
import { API_TYPE_TO_PUBLIC } from "@/lib/resources";
import { getResources } from "@/lib/resource-api";
import { getJobs } from "@/lib/careers-api";
import { jobIsExpired } from "@/lib/careers";
import { publicOrigin } from "@/lib/resource-metadata";
import { isNoindexRuntime, NEXT_BASE_PATH } from "@/lib/site-links";
import { buildSitemapEntries, collectSitemapResources } from "@/lib/sitemap-data";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (isNoindexRuntime()) {
    return [];
  }

  const [resources, jobs] = await Promise.all([
    Promise.all(Object.values(API_TYPE_TO_PUBLIC).map(type =>
      collectSitemapResources(type, page => getResources({ page: String(page) }, type), API_TYPE_TO_PUBLIC),
    )).then(groups => groups.flat()),
    getJobs(),
  ]);
  const activeJobs = jobs
    .filter(job => job.status === "Published" && !jobIsExpired(job))
    .map(job => ({ id: job.id, updatedAt: job.updatedAt }));
  const origin = publicOrigin();
  return buildSitemapEntries(
    `${origin}${NEXT_BASE_PATH}`,
    SECTORS_DATA.map(sector => sector.slug),
    Object.keys(SOLUTIONS_DATA),
    resources,
    activeJobs,
  );
}
