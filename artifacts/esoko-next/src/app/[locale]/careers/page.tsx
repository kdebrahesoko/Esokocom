import { initRequestLocale } from "@/i18n/server";
import { localizeMetadata } from "@/i18n/metadata";
import type { LocaleParams } from "@/i18n/types";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { getJobs } from "@/lib/careers-api";
import { CareersLanding } from "@/components/careers/parity/CareersLanding";
export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await initRequestLocale(params);
  return localizeMetadata(pageMetadata("Careers | Esoko", "Explore published opportunities with Esoko across technology, agriculture and operations.", "/careers"), locale);
}
type Search = Record<string, string | string[] | undefined>;
export default async function CareersPage({ params, searchParams }: LocaleParams & { searchParams: Promise<Search> }) {
  await initRequestLocale(params);
  const [jobs, search] = await Promise.all([getJobs(), searchParams]);
  return <CareersLanding jobs={jobs} search={search} />;
}
