import { initRequestLocale } from "@/i18n/server";
import { localizeMetadata } from "@/i18n/metadata";
import type { LocaleParams } from "@/i18n/types";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { getResources, getTaxonomy, type ResourceSearch } from "@/lib/resource-api";
import { ResourceBrowser } from "@/components/resources/ResourceViews";
import { CATEGORY_CARDS, type TypeCounts } from "@/components/resources/ResourcesParity";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await initRequestLocale(params);
  return localizeMetadata(pageMetadata("Agriculture Resources and Insights | Esoko",
    "Explore agricultural research, events, podcasts, webinars, reports and stories from Esoko's work in Africa.", "/resources"), locale);
}

export default async function ResourcesPage({ params, searchParams }: LocaleParams & { searchParams: Promise<ResourceSearch> }) {
  await initRequestLocale(params);
  const search = await searchParams;
  const [data, taxonomy, counts] = await Promise.all([getResources(search), getTaxonomy(), getTypeCounts()]);
  return <ResourceBrowser data={data} {...taxonomy} search={search} counts={counts} />;
}

/** Counts use published-only fetching; failures reach the existing error boundary. */
async function getTypeCounts(): Promise<TypeCounts> {
  const totals = await Promise.all(CATEGORY_CARDS.map(async ({ slug }) =>
    [slug, (await getResources({}, slug)).total] as const,
  ));
  return Object.fromEntries(totals);
}
