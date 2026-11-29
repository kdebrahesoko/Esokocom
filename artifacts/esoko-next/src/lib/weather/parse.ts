/**
 * Pure parsers for the three official sources behind the Weather page. They take
 * raw payloads and return the shapes in ./types, so they can be unit tested
 * without network access. Keep this module free of runtime imports.
 */
import type { AlertsResult, CurrentConditions, DailyWeather, ForecastResult, HistoryResult, OfficialAlert } from "./types";

const MS_TO_KMH = 3.6;
const round1 = (value: number) => Math.round(value * 10) / 10;

/** Approximate local UTC offset (whole hours) from longitude; exact for Ghana (UTC+0). */
export function utcOffsetHours(lon: number): number {
  return Math.round(lon / 15);
}

function localDate(isoTime: string, offsetHours: number): string {
  return new Date(Date.parse(isoTime) + offsetHours * 3_600_000).toISOString().slice(0, 10);
}

/* ------------------------------------------------------------------ */
/* MET Norway Locationforecast 2.0 "complete"                           */
/* ------------------------------------------------------------------ */

type MetDetails = Record<string, number | undefined>;
type MetStep = {
  time: string;
  data: {
    instant?: { details?: MetDetails };
    next_1_hours?: { summary?: { symbol_code?: string }; details?: MetDetails };
    next_6_hours?: { summary?: { symbol_code?: string }; details?: MetDetails };
    next_12_hours?: { summary?: { symbol_code?: string }; details?: MetDetails };
  };
};
type MetPayload = { properties?: { meta?: { updated_at?: string }; timeseries?: MetStep[] } };

/**
 * Current conditions come from the forecast step closest to `now` (a model
 * estimate, not a station observation). Daily highs and lows combine the
 * non-overlapping 6-hour blocks starting 00/06/12/18 UTC (assigned to the local
 * date of each block's midpoint) with the instant values, so today's partial day
 * never reports a high below the current temperature.
 */
export function parseMetForecast(payload: unknown, lon: number, now: Date, days = 7): ForecastResult {
  const props = (payload as MetPayload)?.properties;
  const series = props?.timeseries;
  if (!Array.isArray(series) || series.length === 0) throw new Error("Forecast response had no time series");
  const offset = utcOffsetHours(lon);

  const nowMs = now.getTime();
  const currentStep = series.reduce((best, step) =>
    Math.abs(Date.parse(step.time) - nowMs) < Math.abs(Date.parse(best.time) - nowMs) ? step : best, series[0]);
  const instant = currentStep.data.instant?.details ?? {};
  if (typeof instant.air_temperature !== "number") throw new Error("Forecast response had no temperature");
  const current: CurrentConditions = {
    time: currentStep.time,
    temperatureC: round1(instant.air_temperature),
    humidityPct: Math.round(instant.relative_humidity ?? 0),
    windKmh: Math.round((instant.wind_speed ?? 0) * MS_TO_KMH),
    windFromDeg: Math.round(instant.wind_from_direction ?? 0),
    rainNextHourMm: currentStep.data.next_1_hours?.details?.precipitation_amount ?? null,
    symbol: currentStep.data.next_1_hours?.summary?.symbol_code
      ?? currentStep.data.next_6_hours?.summary?.symbol_code ?? "",
  };

  type Acc = { max: number[]; min: number[]; rain: number; rainBlocks: number; wind: number[]; humidity: number[]; symbols: string[] };
  const byDay = new Map<string, Acc>();
  const acc = (date: string) => {
    let entry = byDay.get(date);
    if (!entry) { entry = { max: [], min: [], rain: 0, rainBlocks: 0, wind: [], humidity: [], symbols: [] }; byDay.set(date, entry); }
    return entry;
  };

  for (const step of series) {
    const date = localDate(step.time, offset);
    const details = step.data.instant?.details ?? {};
    if (typeof details.air_temperature === "number") { acc(date).max.push(details.air_temperature); acc(date).min.push(details.air_temperature); }
    if (typeof details.wind_speed === "number") acc(date).wind.push(details.wind_speed);
    if (typeof details.relative_humidity === "number") acc(date).humidity.push(details.relative_humidity);

    const hourUtc = new Date(step.time).getUTCHours();
    const six = step.data.next_6_hours;
    if (hourUtc % 6 === 0 && six?.details) {
      const block = acc(localDate(new Date(Date.parse(step.time) + 3 * 3_600_000).toISOString(), offset));
      if (typeof six.details.air_temperature_max === "number") block.max.push(six.details.air_temperature_max);
      if (typeof six.details.air_temperature_min === "number") block.min.push(six.details.air_temperature_min);
      if (typeof six.details.precipitation_amount === "number") { block.rain += six.details.precipitation_amount; block.rainBlocks += 1; }
      if (six.summary?.symbol_code) block.symbols.push(six.summary.symbol_code);
    }
  }

  const today = localDate(now.toISOString(), offset);
  const result: DailyWeather[] = [...byDay.entries()]
    .filter(([date, entry]) => date >= today && entry.max.length > 0)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(0, days)
    .map(([date, entry]) => ({
      date,
      maxC: round1(Math.max(...entry.max)),
      minC: round1(Math.min(...entry.min)),
      rainMm: entry.rainBlocks ? round1(entry.rain) : null,
      windKmh: entry.wind.length ? Math.round(Math.max(...entry.wind) * MS_TO_KMH) : null,
      humidityPct: entry.humidity.length ? Math.round(entry.humidity.reduce((a, b) => a + b, 0) / entry.humidity.length) : null,
      // Prefer a daytime summary; the evening block alone would show a night icon.
      // Today may only have the evening block left, so fall back to the current hour's summary.
      symbol: entry.symbols.find(symbol => symbol.endsWith("_day")) ?? entry.symbols.find(symbol => !symbol.endsWith("_night"))
        ?? (date === today && current.symbol ? current.symbol : entry.symbols[0]),
    }));

  return { updatedAt: props?.meta?.updated_at ?? currentStep.time, current, days: result };
}

/* ------------------------------------------------------------------ */
/* NASA POWER daily point API                                           */
/* ------------------------------------------------------------------ */

type PowerPayload = { properties?: { parameter?: Record<string, Record<string, number>> }; header?: { fill_value?: number } };

/** Most recent `days` complete days. POWER publishes with a few days' delay; missing days use the fill value. */
export function parsePowerHistory(payload: unknown, days = 7): HistoryResult {
  const p = (payload as PowerPayload)?.properties?.parameter;
  if (!p?.T2M_MAX) throw new Error("History response had no temperature data");
  const fill = (payload as PowerPayload).header?.fill_value ?? -999;
  const value = (key: string, date: string) => {
    const v = p[key]?.[date];
    return typeof v === "number" && v !== fill && v > -900 ? v : null;
  };
  const dates = Object.keys(p.T2M_MAX).sort().filter(date => value("T2M_MAX", date) !== null && value("PRECTOTCORR", date) !== null);
  return {
    days: dates.slice(-days).map(date => {
      const wind = value("WS2M", date);
      const humidity = value("RH2M", date);
      const max = value("T2M_MAX", date);
      const min = value("T2M_MIN", date);
      const rain = value("PRECTOTCORR", date);
      return {
        date: `${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6, 8)}`,
        maxC: max === null ? null : round1(max),
        minC: min === null ? null : round1(min),
        rainMm: rain === null ? null : round1(rain),
        windKmh: wind === null ? null : Math.round(wind * MS_TO_KMH),
        humidityPct: humidity === null ? null : Math.round(humidity),
      };
    }),
  };
}

/* ------------------------------------------------------------------ */
/* GMet CAP 1.2 alerts                                                  */
/* ------------------------------------------------------------------ */

function decodeXml(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function tagValues(xml: string, tag: string): string[] {
  const pattern = new RegExp(`<(?:[a-z]+:)?${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</(?:[a-z]+:)?${tag}>`, "gi");
  return [...xml.matchAll(pattern)].map(match => decodeXml(match[1]));
}
const tagValue = (xml: string, tag: string) => tagValues(xml, tag)[0] ?? "";

export type FeedItem = { title: string; link: string; pubDate: string };

/** RSS items (newest first, as published) plus the feed's build date. */
export function parseCapFeed(xml: string): { updatedAt: string | null; items: FeedItem[] } {
  if (!/<rss[\s>]/i.test(xml)) throw new Error("Alert feed was not RSS");
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)].map(match => ({
    title: tagValue(match[1], "title"),
    link: tagValue(match[1], "link"),
    pubDate: tagValue(match[1], "pubDate"),
  })).filter(item => /^https:\/\/www\.meteo\.gov\.gh\//.test(item.link));
  const built = tagValue(xml, "lastBuildDate");
  return { updatedAt: built && !Number.isNaN(Date.parse(built)) ? new Date(built).toISOString() : null, items };
}

/** Ray-casting test; CAP polygons are "lat,lon lat,lon ..." pairs. */
export function polygonContains(polygon: string, lat: number, lon: number): boolean {
  const points = polygon.trim().split(/\s+/).map(pair => pair.split(",").map(Number)).filter(p => p.length === 2 && p.every(Number.isFinite));
  if (points.length < 3) return false;
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [yi, xi] = points[i];
    const [yj, xj] = points[j];
    if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/**
 * One CAP alert document. Returns null for anything that is not a current,
 * public, actual alert (tests, exercises, cancellations or expired messages).
 */
export function parseCapAlert(xml: string, sourceUrl: string, now: Date, lat: number, lon: number): OfficialAlert | null {
  if (!/<(?:cap:)?alert[\s>]/i.test(xml)) return null;
  if (tagValue(xml, "status") !== "Actual" || tagValue(xml, "scope") !== "Public") return null;
  if (tagValue(xml, "msgType") === "Cancel") return null;
  const info = /<(?:cap:)?info>([\s\S]*?)<\/(?:cap:)?info>/i.exec(xml)?.[1];
  if (!info) return null;
  const expires = tagValue(info, "expires");
  if (!expires || Number.isNaN(Date.parse(expires)) || Date.parse(expires) <= now.getTime()) return null;
  const areas = [...info.matchAll(/<(?:cap:)?area>([\s\S]*?)<\/(?:cap:)?area>/gi)].map(match => match[1]);
  const web = tagValue(info, "web");
  const onset = tagValue(info, "onset");
  return {
    id: tagValue(xml, "identifier") || sourceUrl,
    headline: tagValue(info, "headline") || tagValue(info, "event"),
    event: tagValue(info, "event"),
    severity: tagValue(info, "severity"),
    urgency: tagValue(info, "urgency"),
    description: tagValue(info, "description"),
    instruction: tagValue(info, "instruction"),
    areas: areas.map(area => tagValue(area, "areaDesc")).filter(Boolean),
    sent: tagValue(xml, "sent"),
    onset: onset || null,
    expires,
    url: /^https:\/\/www\.meteo\.gov\.gh\//.test(web) ? web : sourceUrl,
    coversLocation: areas.some(area => tagValues(area, "polygon").some(polygon => polygonContains(polygon, lat, lon))),
  };
}

export function sortAlerts(alerts: OfficialAlert[]): AlertsResult["active"] {
  const rank: Record<string, number> = { Extreme: 0, Severe: 1, Moderate: 2, Minor: 3 };
  return [...alerts].sort((a, b) =>
    Number(b.coversLocation) - Number(a.coversLocation)
    || (rank[a.severity] ?? 4) - (rank[b.severity] ?? 4)
    || Date.parse(b.sent) - Date.parse(a.sent));
}
