import "server-only";
import { notFound } from "next/navigation";
import { setRequestI18n } from "@esoko/i18n-jsx";
import { hashKey, textKey, translateText } from "@esoko/i18n-jsx/core";
import { DEFAULT_LOCALE, isRoutableLocale } from "./locales";
import { localizeHref } from "./paths";
import fr from "./messages/fr.json";
import tw from "./messages/tw.json";
import ee from "./messages/ee.json";
import ha from "./messages/ha.json";

/** Readable catalogs: { "English source text": "Translation" }. Empty values are untranslated. */
const SOURCE_CATALOGS: Record<string, Record<string, string>> = { fr, tw, ee, ha };
const hashed = new Map<string, Record<string, string>>();

/** Catalog keyed by the hash of the English text, as used by the JSX runtime and the client. */
export function catalogFor(locale: string): Record<string, string> | null {
  if (locale === DEFAULT_LOCALE) return null;
  const cached = hashed.get(locale);
  if (cached) return cached;
  const result: Record<string, string> = {};
  for (const [english, translation] of Object.entries(SOURCE_CATALOGS[locale] ?? {})) {
    if (translation && translation.trim()) result[hashKey(textKey(english))] = translation;
  }
  hashed.set(locale, result);
  return result;
}

/**
 * Activate a language for this request's Server Components. Call at the top of every
 * [locale] layout, page and generateMetadata. Unknown or hidden languages return 404.
 */
export async function initRequestLocale(params: Promise<{ locale: string }> | { locale: string }): Promise<string> {
  const { locale } = await params;
  if (!isRoutableLocale(locale)) notFound();
  setRequestI18n(locale === DEFAULT_LOCALE ? null : {
    locale,
    catalog: catalogFor(locale),
    localizeHref: href => localizeHref(href, locale),
  });
  return locale;
}

/** Translate a plain string outside JSX (metadata, JSON-LD names). */
export function translate(locale: string, text: string): string {
  return translateText(catalogFor(locale), text);
}
