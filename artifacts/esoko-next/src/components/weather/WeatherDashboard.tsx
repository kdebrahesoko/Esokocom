'use client';

import './weather.css';
import type { ReactNode } from 'react';
import { Droplets, RefreshCw, Umbrella, Wind } from 'lucide-react';
import type { ForecastResult, WeatherPlace } from '@/lib/weather/types';
import { DailyWeatherChart } from './DailyWeatherChart';
import { LocationPicker } from './LocationPicker';
import { OfficialAlerts } from './OfficialAlerts';
import { useWeather, useWeatherPlace } from './useWeather';
import { dateRange, describeSymbol, fmtRain, timeLabel, windFrom } from './weather-format';

function Unavailable({ children, onRetry }: { children: ReactNode; onRetry?: () => void }) {
  return (
    <div className="weather-unavailable" role="status">
      <p>{children}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="weather-retry">
          <RefreshCw aria-hidden="true" className="w-4 h-4" /> Try again
        </button>
      )}
    </div>
  );
}

export function CurrentConditionsCard({ forecast, place }: { forecast: ForecastResult; place: WeatherPlace }) {
  const { current } = forecast;
  const condition = describeSymbol(current.symbol);
  return (
    <div className="weather-current">
      <p className="weather-current-place"><strong>{place.name}</strong>{place.detail && <span>{place.detail}</span>}</p>
      <div className="weather-current-main">
        <condition.Icon aria-hidden="true" className="weather-current-icon" />
        <p className="weather-current-temp">{Math.round(current.temperatureC)}°C</p>
        <p className="weather-current-label">{condition.label}</p>
      </div>
      <dl className="weather-current-facts">
        <div><dt><Droplets aria-hidden="true" className="w-4 h-4" />Humidity</dt><dd>{current.humidityPct}%</dd></div>
        <div><dt><Wind aria-hidden="true" className="w-4 h-4" />Wind</dt><dd>{current.windKmh} km/h from the {windFrom(current.windFromDeg)}</dd></div>
        <div><dt><Umbrella aria-hidden="true" className="w-4 h-4" />Rain next hour</dt><dd>{fmtRain(current.rainNextHourMm)}</dd></div>
      </dl>
      <p className="weather-current-note">
        Forecast for {timeLabel(current.time)}, not a station reading. Updated {timeLabel(forecast.updatedAt, true)}.
      </p>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="weather-grid" aria-hidden="true">
      <div className="weather-card weather-skeleton" style={{ minHeight: 320 }} />
      <div className="weather-card weather-skeleton" style={{ minHeight: 320 }} />
      <div className="weather-card weather-card-wide weather-skeleton" style={{ minHeight: 380 }} />
    </div>
  );
}

export function WeatherDashboard() {
  const [place, setPlace, ready] = useWeatherPlace();
  const weather = useWeather(place, ready);

  return (
    <>
      <section className="weather-picker-band" aria-label="Choose a location">
        <div className="container mx-auto max-w-6xl px-4 md:px-6">
          <LocationPicker place={place} onChange={setPlace} />
        </div>
      </section>

      <section className="weather-body" aria-live="polite" aria-busy={weather.status === 'loading'}>
        <div className="container mx-auto max-w-6xl px-4 md:px-6">
          <h2 className="sr-only">Weather for {place.name}</h2>
          {weather.status === 'loading' && <><p className="sr-only">Loading weather for {place.name}…</p><Skeleton /></>}
          {weather.status === 'error' && (
            <Unavailable onRetry={weather.retry}>Weather data is unavailable right now. Please try again in a few minutes.</Unavailable>
          )}
          {weather.status === 'ready' && (() => {
            const { forecast, history, alerts } = weather.data;
            return (
              <div className="weather-grid">
                <article className="weather-card" aria-labelledby="weather-now">
                  <h2 id="weather-now" className="weather-card-title">Now</h2>
                  {forecast.ok
                    ? <CurrentConditionsCard forecast={forecast.data} place={place} />
                    : <Unavailable onRetry={weather.retry}>The forecast service is unavailable right now.</Unavailable>}
                </article>

                <article className="weather-card" aria-labelledby="weather-alerts">
                  <h2 id="weather-alerts" className="weather-card-title">Official warnings</h2>
                  <p className="weather-card-sub">From the Ghana Meteorological Agency (GMet)</p>
                  <OfficialAlerts alerts={alerts} place={place} />
                </article>

                <article className="weather-card weather-card-wide" aria-labelledby="weather-forecast-title">
                  {forecast.ok ? (
                    <DailyWeatherChart id="weather-forecast" title="Next 7 days" days={forecast.data.days}
                      todayDate={forecast.data.current.time.slice(0, 10)} showConditions
                      note={`Forecast for ${place.name}. Today covers the rest of the day.`}
                      windNote="Wind is the strongest forecast wind of the day, measured 10 m above the ground." />
                  ) : (
                    <><h3 id="weather-forecast-title" className="weather-card-title">Next 7 days</h3>
                      <Unavailable onRetry={weather.retry}>The forecast service is unavailable right now.</Unavailable></>
                  )}
                </article>

                <article className="weather-card weather-card-wide" aria-labelledby="weather-history-title">
                  {history.ok && history.data.days.length > 0 ? (
                    <DailyWeatherChart id="weather-history" title="Past 7 days" days={history.data.days}
                      note={`Latest week available: ${dateRange(history.data.days[0].date, history.data.days.at(-1)!.date)}. Past data arrives a few days late.`}
                      windNote="Wind is the daily average, measured 2 m above the ground. Values are estimates from satellite and weather models, not a local station." />
                  ) : (
                    <><h3 id="weather-history-title" className="weather-card-title">Past 7 days</h3>
                      <Unavailable onRetry={weather.retry}>Past weather is unavailable right now.</Unavailable></>
                  )}
                </article>
              </div>
            );
          })()}
        </div>
      </section>
    </>
  );
}
