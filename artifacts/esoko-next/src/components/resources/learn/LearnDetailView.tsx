import Image from "next/image";
import Link from "@/i18n/Link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Globe2,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import type { LearnMaterial } from "@/data/learn-materials";
import { LearnShareButton } from "./LearnShareButton";

export function LearnDetailView({
  material,
  related,
}: {
  material: LearnMaterial;
  related: LearnMaterial[];
}) {
  return (
    <div className="esoko-home bg-background text-foreground">
      {/* Header band */}
      <header className="border-b border-border bg-muted/60 pb-12 pt-28 md:pt-32">
        <div className="container mx-auto max-w-5xl px-4 md:px-6">
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <Link href="/resources/" className="hover:text-primary hover:underline">
              Resources
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/resources/learn/" className="hover:text-primary hover:underline">
              Learn
            </Link>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-foreground">{material.enterprise}</span>
          </nav>

          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-primary px-3.5 py-1 text-xs font-semibold text-primary-foreground">
              {material.format}
            </span>
            <span className="rounded-full border border-border bg-background px-3.5 py-1 text-xs font-semibold text-primary">
              {material.categoryLabel}
            </span>
            <span className="rounded-full border border-border bg-background px-3.5 py-1 text-xs font-semibold text-foreground">
              {material.level}
            </span>
            <span className="rounded-full border border-border bg-background px-3.5 py-1 text-xs font-semibold text-muted-foreground">
              Free &amp; Open Access
            </span>
          </div>

          <h1 className="font-heading text-3xl font-bold leading-tight text-foreground sm:text-4xl md:text-5xl">
            {material.title}
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted-foreground">
            {material.subtitle}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Globe2 className="h-4 w-4 text-primary" aria-hidden="true" />
              {material.country} · {material.language}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-primary" aria-hidden="true" />
              {material.readMinutes} min read
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-primary" aria-hidden="true" />
              Published {material.publishedAt}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <UserCheck className="h-4 w-4 text-primary" aria-hidden="true" />
              Reviewed by {material.reviewer}
            </span>
          </div>

          {/* Hero image */}
          <figure className="relative mt-8 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-border bg-muted shadow-xs">
            <Image
              src={material.image}
              alt={material.imageAlt}
              fill
              priority
              sizes="(min-width: 1024px) 960px, 100vw"
              className="object-cover"
            />
          </figure>

          {/* Key highlights */}
          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {material.highlights.map((item) => (
              <div key={item.label} className="rounded-xl border border-border bg-background p-4">
                <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {item.label}
                </dt>
                <dd className="mt-1 font-heading text-base font-bold text-foreground sm:text-lg">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      {/* Main article + Table of Contents */}
      <div className="container mx-auto max-w-5xl px-4 py-12 md:px-6 md:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Sidebar TOC */}
          <aside className="lg:col-span-4">
            <div className="space-y-6 lg:sticky lg:top-24">
              <div className="rounded-2xl border border-border bg-muted/40 p-5">
                <h2 className="mb-3 font-heading text-sm font-bold uppercase tracking-wider text-primary">
                  In this guide
                </h2>
                <nav aria-label="Guide sections">
                  <ul className="space-y-2 text-sm">
                    {material.sections.map((section) => (
                      <li key={section.id}>
                        <a
                          href={`#${section.id}`}
                          className="block rounded-lg px-2 py-1.5 text-muted-foreground transition-colors hover:bg-background hover:text-primary"
                        >
                          {section.heading}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              </div>

              <div className="rounded-2xl border border-border bg-background p-5">
                <h2 className="mb-3 font-heading text-sm font-bold uppercase tracking-wider text-muted-foreground">
                  Share this guide
                </h2>
                <LearnShareButton title={material.title} />
              </div>

              <Link
                href="/resources/learn/"
                className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to Esoko Learning Hub
              </Link>
            </div>
          </aside>

          {/* Article body */}
          <article className="space-y-10 lg:col-span-8">
            {/* Safety notice */}
            <div className="flex items-start gap-3 rounded-2xl border border-primary/25 bg-muted/60 p-5">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
              <div className="text-sm leading-relaxed text-foreground">
                <p className="font-semibold text-primary">Agricultural &amp; veterinary safety notice</p>
                <p className="mt-1 text-muted-foreground">{material.safetyNote}</p>
              </div>
            </div>

            {material.sections.map((section) => (
              <section key={section.id} id={section.id} className="scroll-mt-28 space-y-4">
                <h2 className="font-heading text-2xl font-bold text-foreground">
                  {section.heading}
                </h2>

                {section.paragraphs?.map((para, idx) => (
                  <p key={idx} className="text-base leading-relaxed text-muted-foreground">
                    {para}
                  </p>
                ))}

                {section.bullets && section.bullets.length > 0 && (
                  <ul className="space-y-2.5 pt-1">
                    {section.bullets.map((bullet, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-base leading-relaxed text-foreground">
                        <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {section.table && (
                  <div className="overflow-x-auto rounded-xl border border-border bg-background">
                    <table className="w-full border-collapse text-left text-sm">
                      {section.table.caption && (
                        <caption className="border-b border-border bg-muted/60 px-4 py-2.5 text-left font-heading text-xs font-bold uppercase tracking-wider text-primary">
                          {section.table.caption}
                        </caption>
                      )}
                      <thead>
                        <tr className="border-b border-border bg-muted/30">
                          {section.table.headers.map((header) => (
                            <th key={header} scope="col" className="px-4 py-3 font-semibold text-foreground">
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {section.table.rows.map((row, rowIdx) => (
                          <tr key={rowIdx} className="hover:bg-muted/20">
                            {row.map((cell, cellIdx) => (
                              <td
                                key={cellIdx}
                                className={`px-4 py-3 align-top ${cellIdx === 0 ? "font-semibold text-foreground" : "text-muted-foreground"}`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {section.callout && (
                  <div
                    className={`flex items-start gap-3 rounded-xl border p-4 text-sm leading-relaxed ${
                      section.callout.tone === "caution"
                        ? "border-brand/35 bg-brand/5 text-foreground"
                        : "border-primary/25 bg-muted/50 text-foreground"
                    }`}
                  >
                    <AlertTriangle
                      className={`mt-0.5 h-5 w-5 shrink-0 ${
                        section.callout.tone === "caution" ? "text-brand" : "text-primary"
                      }`}
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold text-foreground">{section.callout.title}</p>
                      <p className="mt-1 text-muted-foreground">{section.callout.text}</p>
                    </div>
                  </div>
                )}
              </section>
            ))}

            {/* Governance footer */}
            <footer className="rounded-2xl border border-border bg-muted/40 p-5 text-sm text-muted-foreground">
              <p>
                <strong className="text-foreground">Source &amp; review:</strong> Authored by {material.author}. Reviewed by {material.reviewer}. Published {material.publishedAt}; next scheduled technical review {material.reviewDueAt}.
              </p>
            </footer>
          </article>
        </div>

        {/* Related learning materials */}
        {related.length > 0 && (
          <section aria-labelledby="related-learn-heading" className="mt-16 border-t border-border pt-12">
            <div className="mb-6 flex items-baseline justify-between gap-4">
              <h2 id="related-learn-heading" className="font-heading text-2xl font-bold text-foreground">
                Continue learning
              </h2>
              <Link href="/resources/learn/" className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
                View all materials
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={`/resources/learn/${item.slug}/`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-background transition-all hover:border-primary/40 hover:shadow-md"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                    <Image
                      src={item.image}
                      alt={item.imageAlt}
                      fill
                      sizes="(min-width: 768px) 33vw, 100vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <span className="text-xs font-semibold text-primary">{item.categoryLabel}</span>
                    <h3 className="mt-1 font-heading text-base font-bold text-foreground group-hover:text-primary">
                      {item.title}
                    </h3>
                    <span className="mt-auto inline-flex items-center gap-1 pt-4 text-xs font-semibold text-primary">
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      Read guide
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
