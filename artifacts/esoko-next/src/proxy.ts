import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isRoutableLocale } from "@/i18n/locales";
import { stripLocalePrefix } from "@/i18n/paths";
import { isNoindexRuntime } from "@/lib/site-links";

function applyRobotsHeader(response: NextResponse): NextResponse {
  if (isNoindexRuntime()) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  }
  return response;
}

/**
 * Language routing. Pathnames here exclude the basePath, so this works the same
 * under "/esoko-next" today and at "/" after the planned move.
 *
 * - English keeps today's URLs ("/company/"); it is served internally from "/en/...".
 * - "/en/..." redirects to the unprefixed English URL (one canonical address).
 * - Other languages are served at "/fr/..." only while that language is routable
 *   (complete, or draft on the development preview / QA). Hidden languages 404.
 * - A language the visitor explicitly chose in the switcher (cookie) is remembered.
 *   Browser language settings never redirect; they only trigger a dismissible suggestion.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const { locale, path } = stripLocalePrefix(pathname);
  const explicitDefault = /^\/en(\/|$)/.exec(pathname);

  if (explicitDefault) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return applyRobotsHeader(NextResponse.redirect(url, 308));
  }

  if (locale !== DEFAULT_LOCALE && isRoutableLocale(locale)) {
    return applyRobotsHeader(NextResponse.next());
  }

  // Unprefixed path (or a hidden language prefix, which then 404s as an unknown English page).
  const remembered = request.cookies.get(LOCALE_COOKIE)?.value;
  const wantsPrefetch = request.headers.has("next-router-prefetch") || request.headers.get("purpose") === "prefetch";
  if (locale === DEFAULT_LOCALE && remembered && remembered !== DEFAULT_LOCALE && isRoutableLocale(remembered) && !wantsPrefetch) {
    const url = request.nextUrl.clone();
    url.pathname = `/${remembered}${path === "/" ? "/" : path}`;
    const response = NextResponse.redirect(url, 307);
    response.headers.set("Vary", "Cookie");
    return applyRobotsHeader(response);
  }

  const url = request.nextUrl.clone();
  url.pathname = `/${DEFAULT_LOCALE}${pathname === "/" ? "/" : pathname}`;
  return applyRobotsHeader(NextResponse.rewrite(url));
}

export const config = {
  // Pages only: skip Next internals, the assistant and weather data routes, public assets and any file with an extension.
  matcher: ["/", "/((?!_next/|assistant/|weather-data/|api/|site-assets/|favicon|robots|sitemap|.*\\.[a-zA-Z0-9]+$).*)"],
};
