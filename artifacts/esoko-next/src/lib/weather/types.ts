/** Shared, client-safe weather shapes returned by the weather-data route. */

export type WeatherPlace = {
  name: string;
  /** Region / country line shown under the name. */
  detail: string;
  lat: number;
  lon: number;
  /** ISO 3166-1 alpha-2, lower case, when known (e.g. "gh"). */
  countryCode?: string;
};

export type CurrentConditions = {
  /** ISO time of the forecast step these values describe. */
  time: string;
  temperatureC: number;
  humidityPct: number;
  windKmh: number;
  windFromDeg: number;
  rainNextHourMm: number | null;
  symbol: string;
};

export type DailyWeather = {
  /** Local calendar date, YYYY-MM-DD. */
  date: string;
  maxC: number | null;
  minC: number | null;
  rainMm: number | null;
  /** Forecast: highest 10 m wind of the day. History: mean 2 m wind. */
  windKmh: number | null;
  humidityPct: number | null;
  symbol?: string;
};

export type ForecastResult = {
  updatedAt: string;
  current: CurrentConditions;
  days: DailyWeather[];
};

export type HistoryResult = {
  days: DailyWeather[];
};

export type OfficialAlert = {
  id: string;
  headline: string;
  event: string;
  severity: string;
  urgency: string;
  description: string;
  instruction: string;
  areas: string[];
  sent: string;
  onset: string | null;
  expires: string | null;
  url: string;
  /** True when one of the alert's polygons contains the selected location. */
  coversLocation: boolean;
};

export type AlertsResult = {
  /** When GMet's feed was last built, if reported. */
  feedUpdatedAt: string | null;
  /** When Esoko last read the feed. */
  checkedAt: string;
  active: OfficialAlert[];
};

export type Section<T> = { ok: true; data: T } | { ok: false; error: string };

export type WeatherResponse = {
  place: { lat: number; lon: number };
  forecast: Section<ForecastResult>;
  history: Section<HistoryResult>;
  alerts: Section<AlertsResult>;
};
