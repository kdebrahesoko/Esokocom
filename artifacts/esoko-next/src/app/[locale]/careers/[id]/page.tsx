import { initRequestLocale } from "@/i18n/server";
import { localizeMetadata } from "@/i18n/metadata";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getJob, getJobs } from "@/lib/careers-api";
import { jobMetadata, jobJsonLd } from "@/lib/careers-metadata";
import { CareerDetail } from "@/components/careers/CareersViews";
type Props = { params: Promise<{ locale: string; id: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await initRequestLocale(params);
  const job = await getJob((await params).id);
  if (!job) notFound();
  return localizeMetadata(jobMetadata(job), locale);
}
export default async function JobPage({ params }: Props) {
  await initRequestLocale(params);
  const job = await getJob((await params).id);
  if (!job) notFound();
  const jobs = await getJobs();
  const json = jobJsonLd(job);
  return <>
    {json && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />}
    <CareerDetail job={job} related={jobs.filter(j => j.id !== job.id && j.department === job.department).slice(0, 3)} />
  </>;
}
