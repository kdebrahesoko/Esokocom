import { initRequestLocale } from "@/i18n/server";
import { localizeMetadata } from "@/i18n/metadata";
import type { LocaleParams } from "@/i18n/types";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import type { PublicJob } from "@/lib/careers";
import { getJobs } from "@/lib/careers-api";
import { CareersLanding } from "@/components/careers/parity/CareersLanding";
export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await initRequestLocale(params);
  return localizeMetadata(pageMetadata(
    "Careers at Esoko | Agriculture and Technology Jobs",
    "Explore published Esoko vacancies across technology, agriculture and operations. Review role requirements and application details for each opening.",
    "/careers",
  ), locale);
}
type Search = Record<string, string | string[] | undefined>;
export default async function CareersPage({ params, searchParams }: LocaleParams & { searchParams: Promise<Search> }) {
  await initRequestLocale(params);
  const search = await searchParams;
  let jobs: PublicJob[] = [];
  let loadError = false;
  try {
    jobs = await getJobs();
  } catch (err) {
    console.error("Failed to load Careers listings from CMS:", err);
    loadError = true;
  }
  return <CareersLanding jobs={jobs} search={search} loadError={loadError} />;
}
