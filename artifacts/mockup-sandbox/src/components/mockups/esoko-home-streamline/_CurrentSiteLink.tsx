import type { AnchorHTMLAttributes } from "react";

const migratedPrefixes = [
  "/",
  "/resources",
  "/careers",
  "/company",
  "/products-services",
  "/sectors",
  "/solutions",
  "/pricing",
  "/demo",
];

function sourceSiteHref(href: string) {
  if (href === "/#contact") return "/esoko-next/#contact";
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  if (href === "/api" || href.startsWith("/api/")) return href;
  if (href === "/") return "/esoko-next/";
  if (href === "/admin" || href.startsWith("/admin/")) return href;

  const match = /^([^?#]*)(\?[^#]*)?(#.*)?$/.exec(href);
  const path = match?.[1] || "/";
  const query = match?.[2] ?? "";
  const hash = match?.[3] ?? "";
  const migrated = migratedPrefixes.some(prefix =>
    path === prefix || (prefix !== "/" && path.startsWith(`${prefix}/`)),
  );
  if (!migrated) return href;
  const normalizedPath = path.endsWith("/") ? path : `${path}/`;
  return `/esoko-next${normalizedPath}${query}${hash}`;
}

/** Local boundary stub for Next SiteLink/siteHref; no router is imported. */
export function CurrentSiteLink({
  href,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return <a href={sourceSiteHref(href)} {...props} />;
}
