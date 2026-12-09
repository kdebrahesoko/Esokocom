"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "@/i18n/Link";
import {
  ArrowRight,
  BookOpen,
  Clock,
  Filter,
  Globe2,
  GraduationCap,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import {
  LEARN_CATEGORIES,
  LEARN_MATERIALS,
  type LearnCategorySlug,
  type LearnFormat,
  type LearnLevel,
  type LearnMaterial,
} from "@/data/learn-materials";

const FORMATS: readonly LearnFormat[] = ["Practical Guide", "Learning Programme", "Field Reference"];
const LEVELS: readonly LearnLevel[] = ["Beginner", "Intermediate", "Commercial"];
const EXAMPLE_SEARCHES = ["broiler", "pig farming", "layers", "maize", "soil", "weather"] as const;

export function LearnHubClient() {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<LearnCategorySlug | "all">("all");
  const [selectedEnterprise, setSelectedEnterprise] = useState<string>("all");
  const [selectedFormat, setSelectedFormat] = useState<LearnFormat | "all">("all");
  const [selectedLevel, setSelectedLevel] = useState<LearnLevel | "all">("all");

  const enterprises = useMemo(
    () => Array.from(new Set(LEARN_MATERIALS.map((m) => m.enterprise))),
    [],
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of LEARN_MATERIALS) {
      counts[item.categorySlug] = (counts[item.categorySlug] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LEARN_MATERIALS.filter((item) => {
      if (selectedCategory !== "all" && item.categorySlug !== selectedCategory) return false;
      if (selectedEnterprise !== "all" && item.enterprise !== selectedEnterprise) return false;
      if (selectedFormat !== "all" && item.format !== selectedFormat) return false;
      if (selectedLevel !== "all" && item.level !== selectedLevel) return false;
      if (!q) return true;
      const haystack = [
        item.title,
        item.subtitle,
        item.summary,
        item.categoryLabel,
        item.enterprise,
        item.country,
        item.format,
        item.level,
        ...item.tags,
        ...item.sections.map((s) => `${s.heading} ${(s.paragraphs ?? []).join(" ")}`),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query, selectedCategory, selectedEnterprise, selectedFormat, selectedLevel]);

  const hasActiveFilters =
    query.trim() !== "" ||
    selectedCategory !== "all" ||
    selectedEnterprise !== "all" ||
    selectedFormat !== "all" ||
    selectedLevel !== "all";

  function clearFilters() {
    setQuery("");
    setSelectedCategory("all");
    setSelectedEnterprise("all");
    setSelectedFormat("all");
    setSelectedLevel("all");
  }

  return (
    <div className="esoko-home bg-background text-foreground">
      {/* Search & multi-facet filter bar */}
      <section aria-label="Search and filter learning materials" className="border-b border-border bg-muted/60 py-8">
        <div className="container mx-auto max-w-6xl px-4 md:px-6">
          <div className="rounded-2xl border border-border bg-background p-4 shadow-xs md:p-6">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <label htmlFor="learn-search-input" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Search learning materials
                </label>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                  <input
                    id="learn-search-input"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search broilers, pig farming, layers, maize, soil…"
                    data-testid="learn-search-input"
                    className="min-h-11 w-full rounded-xl border border-border bg-muted/40 py-2.5 pl-10 pr-10 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-background focus:outline-none focus:ring-2 focus:ring-primary/25"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      aria-label="Clear search"
                      className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="lg:col-span-2">
                <label htmlFor="learn-filter-enterprise" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Enterprise / Crop
                </label>
                <select
                  id="learn-filter-enterprise"
                  value={selectedEnterprise}
                  onChange={(e) => setSelectedEnterprise(e.target.value)}
                  data-testid="learn-filter-enterprise"
                  className="min-h-11 w-full rounded-xl border border-border bg-muted/40 px-3 py-2.5 text-base text-foreground focus:border-primary focus:bg-background focus:outline-none focus:ring-2 focus:ring-primary/25"
                >
                  <option value="all">All enterprises</option>
                  {enterprises.map((ent) => (
                    <option key={ent} value={ent}>
                      {ent}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-3">
                <label htmlFor="learn-filter-format" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Format
                </label>
                <select
                  id="learn-filter-format"
                  value={selectedFormat}
                  onChange={(e) => setSelectedFormat(e.target.value as LearnFormat | "all")}
                  data-testid="learn-filter-format"
                  className="min-h-11 w-full rounded-xl border border-border bg-muted/40 px-3 py-2.5 text-base text-foreground focus:border-primary focus:bg-background focus:outline-none focus:ring-2 focus:ring-primary/25"
                >
                  <option value="all">All formats</option>
                  {FORMATS.map((fmt) => (
                    <option key={fmt} value={fmt}>
                      {fmt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-2">
                <label htmlFor="learn-filter-level" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Level
                </label>
                <select
                  id="learn-filter-level"
                  value={selectedLevel}
                  onChange={(e) => setSelectedLevel(e.target.value as LearnLevel | "all")}
                  data-testid="learn-filter-level"
                  className="min-h-11 w-full rounded-xl border border-border bg-muted/40 px-3 py-2.5 text-base text-foreground focus:border-primary focus:bg-background focus:outline-none focus:ring-2 focus:ring-primary/25"
                >
                  <option value="all">All levels</option>
                  {LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Category filter pills */}
            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-4" role="group" aria-label="Filter by agricultural category">
              <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <Filter className="h-3.5 w-3.5" aria-hidden="true" />
                Categories:
              </span>
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                aria-pressed={selectedCategory === "all"}
                data-testid="learn-category-all"
                className={`min-h-10 rounded-full px-4 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  selectedCategory === "all"
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-background text-foreground hover:border-primary/40 hover:bg-muted"
                }`}
              >
                All ({LEARN_MATERIALS.length})
              </button>
              {LEARN_CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.slug;
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => setSelectedCategory(cat.slug)}
                    aria-pressed={active}
                    data-testid={`learn-category-${cat.slug}`}
                    className={`min-h-10 rounded-full px-4 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      active
                        ? "bg-primary text-primary-foreground"
                        : "border border-border bg-background text-foreground hover:border-primary/40 hover:bg-muted"
                    }`}
                  >
                    {cat.label} ({categoryCounts[cat.slug] ?? 0})
                  </button>
                );
              })}
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  data-testid="learn-clear-filters"
                  className="ml-auto inline-flex min-h-10 items-center gap-1 rounded-full px-3 py-1.5 text-sm font-semibold text-primary underline underline-offset-4 hover:bg-muted"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset filters
                </button>
              )}
            </div>

            {/* Quick example searches */}
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span>Popular searches:</span>
              {EXAMPLE_SEARCHES.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setQuery(term)}
                  className="rounded-full border border-border bg-muted/50 px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-muted"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Results grid */}
      <section aria-labelledby="learn-catalogue-heading" className="py-14 md:py-18">
        <div className="container mx-auto max-w-6xl px-4 md:px-6">
          <div className="mb-8 flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <h2 id="learn-catalogue-heading" className="font-heading text-2xl font-bold text-foreground md:text-3xl">
                {selectedCategory === "all"
                  ? "All agricultural learning materials"
                  : LEARN_CATEGORIES.find((c) => c.slug === selectedCategory)?.label}
              </h2>
              <p className="mt-1 text-base text-muted-foreground">
                Free, open-access farming guides and training programmes — no account or payment required.
              </p>
            </div>
            <p className="text-sm font-semibold text-primary" role="status" data-testid="learn-result-count">
              Showing {filtered.length} of {LEARN_MATERIALS.length} materials
            </p>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-muted/40 px-6 py-16 text-center" data-testid="learn-empty-state">
              <GraduationCap className="mx-auto mb-3 h-10 w-10 text-primary/60" aria-hidden="true" />
              <h3 className="font-heading text-xl font-bold text-foreground">No learning materials matched your filters</h3>
              <p className="mx-auto mt-2 max-w-md text-base text-muted-foreground">
                Try clearing a filter or searching for a broader topic such as poultry, pig farming, maize or soil health.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Show all learning materials
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3" data-testid="learn-cards-grid">
              {filtered.map((material) => (
                <LearnMaterialCard key={material.slug} material={material} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Open-access & agricultural safety note (PRD §1.1 & §12.1) */}
      <section className="border-t border-border bg-muted/60 py-12">
        <div className="container mx-auto max-w-6xl px-4 md:px-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-border bg-background p-6">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-primary">Open-access commitment</p>
              <h3 className="font-heading text-lg font-bold text-foreground">Free for farmers, students and extension teams</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Every guide and training programme in the Esoko Agricultural Learning Hub is free to read and share without registration, subscriptions or paywalls.
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-background p-6">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-primary">Agricultural safety standard</p>
              <h3 className="font-heading text-lg font-bold text-foreground">Always confirm local veterinary and input guidance</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Educational guides do not replace registered product labels, qualified veterinary diagnosis or local Ministry of Food and Agriculture extension advice.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function LearnMaterialCard({ material }: { material: LearnMaterial }) {
  return (
    <article
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-background transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
      data-testid={`learn-card-${material.slug}`}
    >
      <Link
        href={`/resources/learn/${material.slug}/`}
        className="flex h-full flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
          <Image
            src={material.image}
            alt={material.imageAlt}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            <span className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground shadow-xs">
              {material.format}
            </span>
            {material.featured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-background/95 px-2.5 py-1 text-xs font-semibold text-primary shadow-xs">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                Featured
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-1 flex-col p-6">
          <div className="mb-2.5 flex flex-wrap items-center gap-2 text-xs font-semibold text-primary">
            <span>{material.categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="text-muted-foreground">{material.level}</span>
          </div>

          <h3 className="font-heading text-lg font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
            {material.title}
          </h3>

          <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
            {material.summary}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <Globe2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                {material.country}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                {material.readMinutes} min read
              </span>
            </div>
            <span className="inline-flex items-center gap-1 font-semibold text-primary">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Read free
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
