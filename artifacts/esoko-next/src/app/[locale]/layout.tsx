import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { WhatsAppContact } from "@/components/site/WhatsAppContact";
import EsokoAssistant from "@/components/assistant/EsokoAssistant";
import { I18nProvider } from "@/i18n/I18nProvider";
import { LanguageSuggestion } from "@/components/site/LanguageSuggestion";
import { DesignSystemProvider } from "@/components/site/DesignSystemProvider";
import { catalogFor, initRequestLocale, translate } from "@/i18n/server";
import { getLocale, isRoutableLocale, routableLocales } from "@/i18n/locales";
import { isNoindexRuntime, NEXT_BASE_PATH } from "@/lib/site-links";
import "./globals.css";

type Props = { children: ReactNode; params: Promise<{ locale: string }> };

// Render dynamically at runtime so a single container image honors ESOKO_NOINDEX
// and ESOKO_SHOW_DRAFT_LOCALES (e.g. /fr/ + noindex on QA, indexable English on prod).
export const dynamic = "force-dynamic";
export const dynamicParams = true;

export async function generateMetadata({ params }: Omit<Props, "children">): Promise<Metadata> {
  const locale = await initRequestLocale(params);
  if (!isRoutableLocale(locale)) notFound();
  const noindex = isNoindexRuntime();
  return {
    title: translate(locale, "Esoko | Connecting Farmers to Opportunity"),
    description: translate(locale, "Digital tools for field data, farmer advisory, market access and resilient agriculture across Africa."),
    robots: noindex ? { index: false, follow: false } : { index: true, follow: true },
    icons: { icon: [{ url: `${NEXT_BASE_PATH}/favicon.png`, type: "image/png", sizes: "64x64" }] },
  };
}

export default async function RootLayout({ children, params }: Props) {
  const locale = await initRequestLocale(params);
  if (!isRoutableLocale(locale)) notFound();
  const config = getLocale(locale);
  const availableLocales = routableLocales();
  // dir is only needed for right-to-left languages; omitting it keeps English markup unchanged.
  return <html lang={locale} dir={config?.dir === "rtl" ? "rtl" : undefined}><body>
    <I18nProvider locale={locale} catalog={catalogFor(locale)} availableLocales={availableLocales}>
      <DesignSystemProvider>
      <a className="site-skip-link" href="#site-content">Skip to content</a>
      <SiteHeader />
      <div id="site-content" tabIndex={-1}>{children}</div>
      <SiteFooter />
      <WhatsAppContact />
      <EsokoAssistant />
      {availableLocales.length > 1 && <LanguageSuggestion />}
      </DesignSystemProvider>
    </I18nProvider>
  </body></html>;
}
