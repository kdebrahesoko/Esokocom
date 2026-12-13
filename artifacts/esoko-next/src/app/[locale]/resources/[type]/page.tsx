import { initRequestLocale } from "@/i18n/server";
import { localizeMetadata } from "@/i18n/metadata";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { notFound } from "next/navigation";
import { getResources, getTaxonomy, type ResourceSearch } from "@/lib/resource-api";
import { TYPE_LABELS } from "@/lib/resources";
import { canonicalResourceType, isPublicType } from "@/lib/resource-urls";
import { ResourceBrowser } from "@/components/resources/ResourceViews";

type Props = { params: Promise<{ locale: string; type: string }>; searchParams: Promise<ResourceSearch> };
const CATEGORY_METADATA: Record<string, { title: string; description: string }> = {
  blog: {
    title: "Agriculture Blog | Esoko",
    description: "Read Esoko articles on digital agriculture, farmer services, field data and market access across Africa.",
  },
  events: {
    title: "Agriculture Events | Esoko",
    description: "Find Esoko events about agriculture, digital services, field programmes and market access.",
  },
  podcasts: {
    title: "Agriculture Podcasts | Esoko",
    description: "Listen to Esoko conversations about agriculture, farmer services, digital tools and rural development.",
  },
  webinars: {
    title: "Agriculture Webinars | Esoko",
    description: "Watch Esoko webinars about agricultural data, farmer advisory, market access and digital programmes.",
  },
  research: {
    title: "Agriculture Research and Reports | Esoko",
    description: "Explore Esoko research and reports about agriculture, digital services and field programmes.",
  },
  "customer-stories": {
    title: "Agriculture Customer Stories | Esoko",
    description: "Read stories about organisations using Esoko's digital tools for agriculture and field programmes.",
  },
  reports: {
    title: "Agriculture Research and Reports | Esoko",
    description: "Explore Esoko research and reports about agriculture, digital services and field programmes.",
  },
  guides: {
    title: "Agricultural Guides | Esoko Resources",
    description: "Browse Esoko guides about agriculture, farming practices and digital services.",
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await initRequestLocale(params);
  const { type } = await params;
  if (!isPublicType(type)) notFound();
  const metadata = CATEGORY_METADATA[type] ?? {
    title: `${TYPE_LABELS[type]} | Esoko Resources`,
    description: `Explore Esoko ${TYPE_LABELS[type].toLowerCase()} and agricultural insights.`,
  };
  return localizeMetadata(pageMetadata(metadata.title, metadata.description, `/resources/${canonicalResourceType(type)}`), locale);
}
export default async function ResourceTypePage({ params, searchParams }: Props) {
  await initRequestLocale(params);
  const [{ type }, search] = await Promise.all([params, searchParams]);
  if (!isPublicType(type)) notFound();
  const [data, taxonomy] = await Promise.all([getResources(search, type), getTaxonomy(type)]);
  return <ResourceBrowser data={data} {...taxonomy} search={search} type={type} />;
}
