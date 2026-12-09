import type { Metadata } from "next";
import Link from "@/i18n/Link";
import { GraduationCap, BookOpen, ShieldCheck } from "lucide-react";
import { initRequestLocale } from "@/i18n/server";
import { localizeMetadata } from "@/i18n/metadata";
import type { LocaleParams } from "@/i18n/types";
import { pageMetadata } from "@/lib/page-metadata";
import { LearnHubClient } from "@/components/resources/learn/LearnHubClient";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await initRequestLocale(params);
  return localizeMetadata(
    pageMetadata(
      "Esoko Agricultural Learning Hub | Esoko Resources",
      "Free, open-access agricultural learning guides, livestock training programmes, crop production and climate-smart farming resources from Esoko.",
      "/resources/learn",
    ),
    locale,
  );
}

export default async function LearnLandingPage({ params }: LocaleParams) {
  await initRequestLocale(params);

  return (
    <div className="esoko-home bg-background text-foreground">
      {/* PRD §4.1 Hero */}
      <section className="bg-primary pb-16 pt-28 text-primary-foreground md:pb-20 md:pt-32">
        <div className="container mx-auto max-w-6xl px-4 md:px-6">
          <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-sm text-white/80">
            <Link href="/resources/" className="hover:text-white hover:underline">
              Resources
            </Link>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-white">Learn</span>
          </nav>

          <div className="max-w-3xl">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-1.5 text-sm font-semibold text-white">
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
              Esoko Agricultural Learning Hub · Free &amp; Open Access
            </span>

            <h1 className="font-heading text-3xl font-bold leading-tight text-white sm:text-5xl md:text-6xl">
              Learn. Grow. Innovate. Transform Agriculture.
            </h1>

            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/90">
              Practical, field-tested farming guides and structured training programmes for poultry, livestock, crops, soil health and climate-smart agriculture — free for everyone, with no account or payment required.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium text-white/90">
              <span className="inline-flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-secondary" aria-hidden="true" />
                No login or paywall
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-secondary" aria-hidden="true" />
                Reviewed for African farming contexts
              </span>
            </div>
          </div>
        </div>
      </section>

      <LearnHubClient />
    </div>
  );
}
