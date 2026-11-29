import { DEFAULT_LOCALE, LOCALE_PREFIXES } from "./locales.ts";
import { NEXT_BASE_PATH, SITE_ROUTES } from "../lib/site-links.ts";

/**
 * Remove a leading language prefix from a basePath-free pathname ("/fr/company/" -> "/company/").
 * "/en" is stripped too: English is served internally from "/en/...", which is what
 * usePathname reports while static English pages are prerendered.
 */
export function stripLocalePrefix(pathname: string): { locale: string; path: string } {
  const match = /^\/([a-z]{2,3})(?=\/|$)(.*)$/.exec(pathname);
  if (match && (match[1] === DEFAULT_LOCALE || LOCALE_PREFIXES.includes(match[1]))) {
    return { locale: match[1], path: match[2] || "/" };
  }
  return { locale: DEFAULT_LOCALE, path: pathname || "/" };
}

function isPagePath(path: string): boolean {
  if (/\.[a-z0-9]+$/i.test(path)) return false; // files such as images or PDFs
  return SITE_ROUTES.migratedPrefixes.some(prefix =>
    path === prefix || path === `${prefix}/` || (prefix !== "/" && path.startsWith(`${prefix}/`)));
}

/** Prefix a basePath-free page path with the language ("/company/" -> "/fr/company/"). */
export function localizePath(path: string, locale: string): string {
  if (locale === DEFAULT_LOCALE) return stripLocalePrefix(path).path;
  const { path: bare } = stripLocalePrefix(path);
  const match = /^([^?#]*)(.*)$/.exec(bare);
  const pathname = match?.[1] || "/";
  const rest = match?.[2] ?? "";
  if (!pathname.startsWith("/") || pathname.startsWith("//") || !isPagePath(pathname)) return path;
  return `/${locale}${pathname === "/" ? "/" : pathname}${rest}`;
}

/**
 * Localize an anchor href produced by siteHref (which already includes the basePath).
 * Assets, API routes, external links and bare fragments are returned unchanged.
 */
export function localizeHref(href: string, locale: string): string {
  if (locale === DEFAULT_LOCALE) return href;
  if (href !== NEXT_BASE_PATH && !href.startsWith(`${NEXT_BASE_PATH}/`) && !href.startsWith(`${NEXT_BASE_PATH}?`) && !href.startsWith(`${NEXT_BASE_PATH}#`)) return href;
  const local = href.slice(NEXT_BASE_PATH.length) || "/";
  const normalized = local.startsWith("/") ? local : `/${local}`;
  const localized = localizePath(normalized, locale);
  return localized === normalized ? href : NEXT_BASE_PATH + localized;
}

/** Localize an absolute URL on the public origin (canonical and Open Graph URLs). */
export function localizeAbsoluteUrl(url: string, locale: string): string {
  try {
    const parsed = new URL(url);
    const localized = localizeHref(parsed.pathname + parsed.search + parsed.hash, locale);
    return new URL(localized, parsed.origin).href;
  } catch {
    return url;
  }
}
