import { initRequestLocale } from "@/i18n/server";
import { localizeMetadata } from "@/i18n/metadata";
import type { LocaleParams } from "@/i18n/types";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { WeatherDashboard } from "@/components/weather/WeatherDashboard";
import { WeatherSources } from "@/components/weather/WeatherSources";
import "../home.css";
import "@/components/weather/weather.css";

const TITLE = "Weather and official warnings | Esoko";
const DESC = "Current conditions, a 7-day forecast, the past week's weather and official warnings from the Ghana Meteorological Agency for farming areas across Ghana.";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await initRequestLocale(params);
  return localizeMetadata(pageMetadata(TITLE, DESC, "/weather"), locale);
}

export default async function WeatherPage({ params }: LocaleParams) {
  await initRequestLocale(params);
  return (
    <div className="esoko-home weather-page min-h-[100dvh] flex flex-col">
      <main id="main-content" className="flex-1">
        <section className="weather-hero pt-32 md:pt-36 pb-10">
          <div className="container mx-auto max-w-6xl px-4 md:px-6">
            <h1 className="text-4xl md:text-5xl font-heading font-bold text-white leading-tight max-w-3xl">
              Weather for your farming area
            </h1>
            <p className="text-lg text-white/80 leading-relaxed mt-5 max-w-2xl">
              See conditions now, the next 7 days and the past week, with official warnings from the
              Ghana Meteorological Agency. Choose an area or search for your town.
            </p>
          </div>
        </section>
        <WeatherDashboard />
        <WeatherSources />
      </main>
    </div>
  );
}
