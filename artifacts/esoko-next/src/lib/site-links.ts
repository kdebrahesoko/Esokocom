import { LOCALE_PREFIXES } from "../i18n/locales.ts";

/**
 * Link mapping between the Next.js public site and the legacy staff/admin site.
 *
 * In production root deployments NEXT_PUBLIC_BASE_PATH is "" so public routes
 * resolve at "/" (e.g. "/company/"). In Replit preview builds, BASE_PATH is
 * "/esoko-next" and injected via next.config.ts env.
 */
const resolvedBasePath = (
  process.env.NEXT_PUBLIC_BASE_PATH ??
  process.env.BASE_PATH ??
  ""
).replace(/\/+$/, "");
const normalizedBasePath = resolvedBasePath === "/" ? "" : resolvedBasePath;

/** Switchover controls: all legacy-site navigation must use this map. */
export const SITE_ROUTES = {
  previewBasePath: normalizedBasePath,
  existingSiteBase: "",
  migratedPrefixes: ["/", "/resources", "/careers", "/company", "/products-services", "/sectors", "/solutions", "/pricing", "/demo", "/weather"] as readonly string[],
};
export const NEXT_BASE_PATH = SITE_ROUTES.previewBasePath;
export function isNoindexRuntime(): boolean {
  return NEXT_BASE_PATH !== "" || process.env.ESOKO_NOINDEX?.trim().toLowerCase() === "true";
}
export const IS_PREVIEW_NOINDEX = isNoindexRuntime();

/** Compatibility destinations for homepage sections intentionally removed. */
export const HOME_SECTION_DESTINATIONS: Readonly<Record<string, string>> = {
  solutions: "/products-services/",
  "products-services": "/products-services/",
  sectors: "/sectors/",
  developers: "/products-services/#software-dev",
  resources: "/resources/",
  leadership: "/company/#team",
  partners: "/company/#partners",
};

export function existingSiteHref(path: string): string {
  return `${SITE_ROUTES.existingSiteBase}${path.startsWith("/") ? path : `/${path}`}`;
}

export const CONTACT_HREF = `${NEXT_BASE_PATH}/#contact`;
export const DEMO_HREF = `${NEXT_BASE_PATH}/demo/`;
/** Public platform launch, distinct from the internal Marketplace overview. */
export const MARKETPLACE_URL = "https://marketplace.esoko.com/";
/** Compatibility for existing contact links: no longer a legacy-site handoff. */
export const EXISTING_CONTACT_HREF = CONTACT_HREF;
export function applicationHref(id: string): string {
  return siteHref(`/careers/${encodeURIComponent(id)}`) + "#apply";
}

function isMigratedPath(path: string): boolean {
  return SITE_ROUTES.migratedPrefixes.some(prefix =>
    path === prefix || (prefix !== "/" && path.startsWith(`${prefix}/`)));
}

export function siteHref(href: string): string {
  // Bare fragment links belong to the current page and must not be rewritten.
  const localHref =
    NEXT_BASE_PATH && href.startsWith(NEXT_BASE_PATH + "/")
      ? href.slice(NEXT_BASE_PATH.length)
      : href;
  const homeSection = /^\/#([^?]+)$/.exec(localHref)?.[1];
  const destination = homeSection && HOME_SECTION_DESTINATIONS[homeSection];
  if (destination) return siteHref(destination);
  if (href === "/#contact") return CONTACT_HREF;
  // External URLs, protocol-relative URLs, mailto/tel and bare "#anchor" pass through.
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  if (NEXT_BASE_PATH && (href === NEXT_BASE_PATH || href.startsWith(NEXT_BASE_PATH + "/"))) {
    return href;
  }

  const match = /^([^?#]*)(\?[^#]*)?(#.*)?$/.exec(href);
  const path = match?.[1] || "/";
  const query = match?.[2] ?? "";
  const hash = match?.[3] ?? "";

  if (path === "/api" || path.startsWith("/api/")) return href;
  if (!isMigratedPath(path)) return existingSiteHref(href);
  const withSlash = path.endsWith("/") ? path : path + "/";
  return NEXT_BASE_PATH + withSlash + query + hash;
}

/** Normalise a Next pathname (basePath-free) for active-state comparisons; any language prefix is removed. */
export function normalizeSitePath(pathname: string | null | undefined): string {
  if (!pathname) return "/";
  const prefix = /^\/([a-z]{2,3})(?=\/|$)/.exec(pathname)?.[1];
  // "/en" is the internal English path reported while static pages are prerendered.
  if (prefix && (prefix === "en" || LOCALE_PREFIXES.includes(prefix))) pathname = pathname.slice(prefix.length + 1) || "/";
  const trimmed = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return trimmed || "/";
}
