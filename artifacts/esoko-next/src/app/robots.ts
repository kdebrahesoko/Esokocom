import type { MetadataRoute } from "next";
import { publicOrigin } from "@/lib/resource-metadata";
import { isNoindexRuntime, NEXT_BASE_PATH } from "@/lib/site-links";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  if (isNoindexRuntime()) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  let sitemap: string | undefined;
  try {
    sitemap = `${publicOrigin()}${NEXT_BASE_PATH}/sitemap.xml`;
  } catch {
    sitemap = undefined;
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin/", "/api/", "/assistant/", "/weather-data/"],
    },
    ...(sitemap ? { sitemap } : {}),
  };
}
