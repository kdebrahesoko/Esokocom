import "server-only";
import type { Metadata } from "next";
import { publicOrigin } from "./resource-metadata";
import { isNoindexRuntime, NEXT_BASE_PATH, siteHref } from "./site-links";
import { SITE_SOCIAL_LINKS } from "./site-config";

export function pageMetadata(title: string, description: string, path: string, image = `${NEXT_BASE_PATH}/resources-fallback.jpg`): Metadata {
  const origin = publicOrigin();
  const url = new URL(siteHref(path), origin).href;
  const imageUrl = new URL(image, origin).href;
  const noindex = isNoindexRuntime();
  return {
    title, description,
    robots: noindex ? { index: false, follow: false } : { index: true, follow: true },
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "website", siteName: "Esoko", images: [{ url: imageUrl, alt: "Esoko" }] },
    twitter: { card: "summary_large_image", title, description, images: [imageUrl], site: "@Esoko" },
  };
}

/** Organization facts only; personal profile URLs are not organization sameAs. */
export function organizationJsonLd(): string {
  const origin = publicOrigin();
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${new URL(siteHref("/"), origin).href}#organization`,
    name: "Esoko",
    logo: new URL(`${siteHref("/")}site-assets/esoko-logo.png`, origin).href,
    url: new URL(siteHref("/"), origin).href,
    sameAs: SITE_SOCIAL_LINKS.map(profile => profile.href),
  }).replace(/</g, "\\u003c");
}

export function websiteJsonLd(locale: string): string {
  const origin = publicOrigin();
  const url = new URL(siteHref("/"), origin).href;
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${url}#website`,
    name: "Esoko",
    url,
    inLanguage: locale,
    publisher: { "@id": `${url}#organization` },
  }).replace(/</g, "\\u003c");
}
