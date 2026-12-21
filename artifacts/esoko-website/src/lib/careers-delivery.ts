import type { Job } from "@/data/careers";

export interface WebsiteCareerEntry {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  bodyHtml: string;
  location: string | null;
  employmentType: "Full-time" | "Part-time" | "Contract" | "Internship" | null;
  closingDate: string | null;
  applyUrl: string | null;
  publishedAt: string;
}

function plainText(value: string): string {
  return value.replace(/<[^>]*>/g, " ").replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, "\"").replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, " ").trim();
}

function daysSince(date: string): number {
  const timestamp = Date.parse(date);
  return Number.isFinite(timestamp) ? Math.max(0, Math.floor((Date.now() - timestamp) / 86_400_000)) : 0;
}

export function websiteCareerToJob(career: WebsiteCareerEntry): Job {
  return {
    id: career.slug,
    slug: career.slug,
    title: career.title,
    department: "Other",
    location: career.location ?? "Location not specified",
    type: career.employmentType ?? "Other",
    experience: "Not specified",
    postedDaysAgo: daysSince(career.publishedAt),
    about: plainText(career.summary ?? "") || plainText(career.bodyHtml),
    responsibilities: [],
    requirements: [],
    niceToHave: [],
    skills: [],
    benefits: [],
    deadline: career.closingDate ?? "",
    applicationUrl: career.applyUrl ?? undefined,
    bodyHtml: career.bodyHtml,
    status: "Published",
    seoTitle: `${career.title} | Esoko Careers`,
    seoDescription: career.summary ?? career.title,
  };
}
