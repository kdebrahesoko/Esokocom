import { initRequestLocale } from "@/i18n/server";
import { localizeMetadata } from "@/i18n/metadata";
import type { LocaleParams } from "@/i18n/types";
import type { Metadata } from "next";
import { pageMetadata, organizationJsonLd, websiteJsonLd } from "@/lib/page-metadata";
import "./home.css";
import "./home-refresh.css";
import { HashScroll } from "@/components/home/HashScroll";
import { QuietSignalOpening } from "@/components/home/QuietSignalOpening";
import { PlatformDemoSection } from "@/components/home/sections/PlatformDemoSection";
import { ImpactSection } from "@/components/home/sections/ImpactSection";
import { TrustSection } from "@/components/home/sections/TrustSection";
import { WhoIsEsokoSection } from "@/components/home/sections/WhoIsEsokoSection";
import { CustomerStoriesSection } from "@/components/home/sections/CustomerStoriesSection";
import { CareersSection } from "@/components/home/sections/CareersSection";
import { ContactHandoffSection } from "@/components/home/sections/ContactHandoffSection";
import { FloatingCTA } from "@/components/home/FloatingCTA";
import { SocialFollowSection } from "@/components/home/sections/SocialFollowSection";
import { WeatherPreviewSection } from "@/components/weather/WeatherPreviewSection";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await initRequestLocale(params);
  return localizeMetadata(pageMetadata("Agricultural Technology for Africa | Esoko",
    "Esoko connects farmers to opportunity through field data collection, local-language messaging, marketplace access and climate intelligence across Africa.", "/"), locale);
}

// Server entry: shared header/footer come from the root layout.
export default async function HomePage({ params }: LocaleParams) {
  const locale = await initRequestLocale(params);
  return (
    <div className="esoko-home home-refined min-h-screen w-full bg-background flex flex-col font-sans">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: organizationJsonLd() }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: websiteJsonLd(locale) }} />
      <HashScroll />
      <main id="main-content" className="flex-1">
        <QuietSignalOpening afterHero={
          <>
            <TrustSection />
            <WhoIsEsokoSection />
          </>
        } />
        <ImpactSection />
        <WeatherPreviewSection />
        <PlatformDemoSection />
        <CustomerStoriesSection />
        <CareersSection />
        <ContactHandoffSection />
        <SocialFollowSection />
      </main>
      <FloatingCTA />
    </div>
  );
}
