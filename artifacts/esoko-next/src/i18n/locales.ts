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
  { code: "fr", name: "Français", englishName: "French", dir: "ltr", status: "complete" },
  { code: "tw", name: "Twi", englishName: "Twi (Akan)", dir: "ltr", status: "awaiting" },
  { code: "ee", name: "Eʋegbe", englishName: "Ewe", dir: "ltr", status: "awaiting" },
  { code: "ha", name: "Hausa", englishName: "Hausa", dir: "ltr", status: "awaiting" },
];

/**
 * Draft languages are visible in development preview and on QA/staging
 * (whenever ESOKO_NOINDEX=true or ESOKO_SHOW_DRAFT_LOCALES=true/1).
 * Set ESOKO_SHOW_DRAFT_LOCALES=false/0 (or NEXT_PUBLIC_ESOKO_SHOW_DRAFT_LOCALES=0)
 * to explicitly disable them, or =true/1 to explicitly enable them.
 */
export function draftLocalesEnabled(): boolean {
  const runtimeFlag = process.env.ESOKO_SHOW_DRAFT_LOCALES?.trim().toLowerCase();
  if (runtimeFlag === "1" || runtimeFlag === "true") return true;
  if (runtimeFlag === "0" || runtimeFlag === "false") return false;
  const publicFlag = process.env.NEXT_PUBLIC_ESOKO_SHOW_DRAFT_LOCALES?.trim().toLowerCase();
  if (publicFlag === "1" || publicFlag === "true") return true;
  if (publicFlag === "0" || publicFlag === "false") return false;
  if (process.env.ESOKO_NOINDEX?.trim().toLowerCase() === "true") return true;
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
