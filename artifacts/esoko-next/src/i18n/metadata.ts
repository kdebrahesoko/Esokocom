import "server-only";
import type { Metadata } from "next";
import { DEFAULT_LOCALE, routableLocales } from "./locales";
import { localizeAbsoluteUrl } from "./paths";
import { translate } from "./server";

function text<T>(value: T, locale: string): T {
  return (typeof value === "string" ? translate(locale, value) : value) as T;
}

function canonicalOf(metadata: Metadata): string | null {
  const canonical = metadata.alternates?.canonical;
  if (typeof canonical === "string") return canonical;
  if (canonical instanceof URL) return canonical.href;
  if (canonical && typeof canonical === "object" && "url" in canonical) return String(canonical.url);
  return null;
}

/**
 * Translate page metadata and add language alternates.
 * hreflang links every language version that exists here. On the published site that is
 * approved languages only (draft languages are not routed there), and the tags are omitted
 * while English is the only language. Each language version is its own canonical.
 */
export function localizeMetadata(metadata: Metadata, locale: string): Metadata {
  const englishCanonical = canonicalOf(metadata);
  const published = routableLocales();
  const languages: Record<string, string> = {};
  if (englishCanonical && published.length > 1) {
    for (const l of published) languages[l.code] = localizeAbsoluteUrl(englishCanonical, l.code);
    languages["x-default"] = englishCanonical;
  }
  const alternates = englishCanonical ? {
    ...metadata.alternates,
    canonical: localizeAbsoluteUrl(englishCanonical, locale),
    ...(Object.keys(languages).length ? { languages } : {}),
  } : metadata.alternates;

  if (locale === DEFAULT_LOCALE) return { ...metadata, alternates };

  const og = metadata.openGraph;
  const tw = metadata.twitter;
  return {
    ...metadata,
    title: text(metadata.title, locale),
    description: text(metadata.description, locale),
    alternates,
    openGraph: og ? {
      ...og,
      title: text(og.title, locale),
      description: text(og.description, locale),
      url: typeof og.url === "string" ? localizeAbsoluteUrl(og.url, locale) : og.url,
      locale,
    } : og,
    twitter: tw ? { ...tw, title: text(tw.title, locale), description: text(tw.description, locale) } : tw,
  };
}
