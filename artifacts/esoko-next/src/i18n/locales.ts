/**
 * Single source of truth for website languages.
 *
 * status:
 * - "complete": translated and approved; routed and listed in the switcher everywhere.
 * - "draft": machine-drafted, awaiting a fluent reviewer; routed and listed (marked "Draft")
 *   only where draft languages are enabled (the development preview), never on the published site.
 * - "awaiting": waiting for translation by Esoko staff; not routed and never listed.
 *
 * To publish a language after review, change its status to "complete".
 */
export type LocaleStatus = "complete" | "draft" | "awaiting";

export type LocaleConfig = {
  code: string;
  /** Language name in its own language, shown in the switcher (never a flag). */
  name: string;
  /** English name, used for review files and accessible descriptions. */
  englishName: string;
  dir: "ltr" | "rtl";
  status: LocaleStatus;
};

export const DEFAULT_LOCALE = "en";

export const LOCALES: readonly LocaleConfig[] = [
  { code: "en", name: "English", englishName: "English", dir: "ltr", status: "complete" },
  { code: "fr", name: "Français", englishName: "French", dir: "ltr", status: "draft" },
  { code: "tw", name: "Twi", englishName: "Twi (Akan)", dir: "ltr", status: "awaiting" },
  { code: "ee", name: "Eʋegbe", englishName: "Ewe", dir: "ltr", status: "awaiting" },
  { code: "ha", name: "Hausa", englishName: "Hausa", dir: "ltr", status: "awaiting" },
];

/**
 * Draft languages are visible only in the development preview. Set
 * NEXT_PUBLIC_ESOKO_SHOW_DRAFT_LOCALES=0 to hide them there too (or =1 to force them on).
 */
export function draftLocalesEnabled(): boolean {
  const flag = process.env.NEXT_PUBLIC_ESOKO_SHOW_DRAFT_LOCALES;
  if (flag === "1") return true;
  if (flag === "0") return false;
  return process.env.NODE_ENV !== "production";
}

function isVisible(locale: LocaleConfig): boolean {
  return locale.status === "complete" || (locale.status === "draft" && draftLocalesEnabled());
}

/** Languages served at their own URLs and listed in the switcher. */
export function routableLocales(): LocaleConfig[] {
  return LOCALES.filter(isVisible);
}

/** Approved languages only; used for hreflang so draft text is never advertised. */
export function publishedLocales(): LocaleConfig[] {
  return LOCALES.filter(locale => locale.status === "complete");
}

export function getLocale(code: string | undefined | null): LocaleConfig | undefined {
  return LOCALES.find(locale => locale.code === code);
}

export function isRoutableLocale(code: string | undefined | null): boolean {
  return routableLocales().some(locale => locale.code === code);
}

/** Every configured non-default code, including hidden ones, so prefixes are never mistaken for pages. */
export const LOCALE_PREFIXES: readonly string[] = LOCALES.filter(l => l.code !== DEFAULT_LOCALE).map(l => l.code);

export const LOCALE_COOKIE = "esoko_locale";
export const SUGGESTION_DISMISSED_KEY = "esoko_locale_suggestion_dismissed";
