'use client';

import './weather.css';
import { ArrowRight } from 'lucide-react';
import { SiteLink } from '@/components/site/SiteLink';
import { LocationPicker } from './LocationPicker';
import { OfficialAlerts } from './OfficialAlerts';
import { useWeather, useWeatherPlace } from './useWeather';
import { dayLabel, describeSymbol, fmtRain, fmtTemp } from './weather-format';

/** Compact homepage weather: shares the visitor's chosen place with the Weather page. */
export function WeatherPreviewSection() {
  const [place, setPlace, ready] = useWeatherPlace();
  const weather = useWeather(place, ready);
  const data = weather.status === 'ready' ? weather.data : null;
  const forecast = data?.forecast.ok ? data.forecast.data : null;

  return (
    <section className="weather-preview py-20 md:py-24" aria-labelledby="weather-preview-title">
      <div className="container mx-auto max-w-6xl px-4 md:px-6">
        <div className="weather-preview-head">
          <div>
            <h2 id="weather-preview-title" className="text-3xl md:text-4xl font-heading font-bold text-foreground">
              Weather for farming areas
            </h2>
            <p className="text-lg text-muted-foreground mt-3 max-w-2xl">
              Today&apos;s conditions, the next few days and official warnings from the Ghana Meteorological Agency.
            </p>
          </div>
          <LocationPicker place={place} onChange={setPlace} compact />
        </div>

        <div className="weather-preview-grid" aria-live="polite" aria-busy={weather.status === 'loading'}>
          <div className="weather-card weather-preview-now">
            {weather.status === 'loading' && <div className="weather-skeleton" style={{ minHeight: 168 }} aria-hidden="true" />}
            {(weather.status === 'error' || (data && !forecast)) && (
              <p className="weather-unavailable-text" role="status">The forecast is unavailable right now.</p>
            )}
            {forecast && (() => {
              const condition = describeSymbol(forecast.current.symbol);
              return (
                <>
                  <p className="weather-current-place"><strong>{place.name}</strong>{place.detail && <span>{place.detail}</span>}</p>
                  <div className="weather-preview-temp">
                    <condition.Icon aria-hidden="true" className="weather-current-icon" />
                    <p><span className="weather-current-temp">{Math.round(forecast.current.temperatureC)}°C</span>
                      <span className="weather-current-label">{condition.label}</span></p>
                  </div>
                  <ul className="weather-preview-days" aria-label="Next three days">
                    {forecast.days.slice(1, 4).map(day => {
                      const dayCondition = describeSymbol(day.symbol);
                      return (
                        <li key={day.date}>
                          <span className="weather-day">{dayLabel(day.date)}</span>
                          <dayCondition.Icon aria-hidden="true" className="w-5 h-5" />
                          <span className="sr-only">{dayCondition.label}, </span>
                          <span>{fmtTemp(day.maxC)} / {fmtTemp(day.minC)}</span>
                          <span className="weather-preview-rain">{fmtRain(day.rainMm)} rain</span>
                        </li>
                      );
                    })}
                  </ul>
                </>
              );
            })()}
          </div>

          <div className="weather-card">
            <h3 className="weather-card-title">Official warnings</h3>
            {weather.status === 'loading' && <div className="weather-skeleton" style={{ minHeight: 120 }} aria-hidden="true" />}
            {weather.status === 'error' && <p className="weather-unavailable-text" role="status">Warnings could not be loaded right now.</p>}
            {data && <OfficialAlerts alerts={data.alerts} place={place} limit={1} />}
          </div>
        </div>

        <div className="weather-preview-foot">
          <SiteLink href="/weather" className="weather-preview-link">
            Full forecast and past week <ArrowRight aria-hidden="true" className="w-4 h-4" />
          </SiteLink>
          <p>Forecast: MET Norway. Warnings: Ghana Meteorological Agency.</p>
        </div>
      </div>
    </section>
  );
}
