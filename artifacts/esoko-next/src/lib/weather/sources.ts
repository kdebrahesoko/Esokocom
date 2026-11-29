import "server-only";
import { parseCapAlert, parseCapFeed, parseMetForecast, parsePowerHistory, sortAlerts } from "./parse";
import type { AlertsResult, ForecastResult, HistoryResult, Section, WeatherPlace, WeatherResponse } from "./types";

/**
 * Server-side access to the official sources. Visitors' browsers never call these
 * services directly; responses are cached in memory so repeat visits don't
 * repeat upstream requests.
 *
 * - Forecast: MET Norway Locationforecast (CC BY 4.0, commercial use permitted;
 *   requires an identifying User-Agent and respecting cache expiry).
 * - Past week: NASA POWER daily point data (free and open, no licence restriction).
 * - Alerts: Ghana Meteorological Agency CAP feed (published as public domain).
 * - Place search: OpenStreetMap Nominatim (ODbL; light use, no autocomplete).
 */
const USER_AGENT = "EsokoWebsite/1.0 (+https://esoko.com; info@esoko.com)";
const TIMEOUT_MS = 8000;

type CacheEntry<T> = { value: T; expires: number };
const cache = new Map<string, CacheEntry<unknown>>();
const inflight = new Map<string, Promise<unknown>>();
const MAX_ENTRIES = 500;

async function cached<T>(key: string, ttlMs: number, load: () => Promise<{ value: T; ttlMs?: number }>): Promise<T> {
  const hit = cache.get(key) as CacheEntry<T> | undefined;
  if (hit && hit.expires > Date.now()) return hit.value;
  const running = inflight.get(key) as Promise<T> | undefined;
  if (running) return running;
  const promise = load().then(({ value, ttlMs: override }) => {
    if (cache.size >= MAX_ENTRIES) cache.delete(cache.keys().next().value as string);
    cache.set(key, { value, expires: Date.now() + (override ?? ttlMs) });
    return value;
  }).finally(() => inflight.delete(key));
  inflight.set(key, promise);
  return promise;
}

async function fetchUpstream(url: string, accept: string): Promise<Response> {
  const response = await fetch(url, {
    headers: { "User-Agent": USER_AGENT, Accept: accept },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Upstream returned ${response.status}`);
  return response;
}

/** MET Norway asks for at most 4 decimals; 2 decimals (~1 km) also improves cache sharing. */
export function roundCoord(value: number): number {
  return Math.round(value * 100) / 100;
}

function getForecast(lat: number, lon: number): Promise<ForecastResult> {
  return cached(`forecast:${lat},${lon}`, 30 * 60_000, async () => {
    const response = await fetchUpstream(
      `https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=${lat}&lon=${lon}`, "application/json");
    const expires = Date.parse(response.headers.get("expires") ?? "");
    const ttlMs = Number.isFinite(expires) ? Math.min(Math.max(expires - Date.now(), 5 * 60_000), 60 * 60_000) : undefined;
    // Parse on each cache fill; "now" for current conditions is refreshed with the data.
    return { value: parseMetForecast(await response.json(), lon, new Date()), ttlMs };
  });
}

const yyyymmdd = (date: Date) => date.toISOString().slice(0, 10).replace(/-/g, "");

function getHistory(lat: number, lon: number): Promise<HistoryResult> {
  return cached(`history:${lat},${lon}`, 6 * 60 * 60_000, async () => {
    const end = new Date();
    const start = new Date(end.getTime() - 16 * 86_400_000);
    const params = new URLSearchParams({
      parameters: "T2M_MAX,T2M_MIN,PRECTOTCORR,WS2M,RH2M",
      community: "AG", latitude: String(lat), longitude: String(lon),
      start: yyyymmdd(start), end: yyyymmdd(end), format: "JSON",
    });
    const response = await fetchUpstream(`https://power.larc.nasa.gov/api/temporal/daily/point?${params}`, "application/json");
    return { value: parsePowerHistory(await response.json()) };
  });
}

const GMET_FEED = "https://www.meteo.gov.gh/api/cap/rss.xml";
const ALERT_DOC_LIMIT = 8;

/** Alert documents rarely change once issued; the feed itself is re-read every 5 minutes. */
function getAlertDocument(url: string): Promise<string> {
  return cached(`cap:${url}`, 30 * 60_000, async () => ({ value: await (await fetchUpstream(url, "application/xml")).text() }));
}

async function getAlerts(lat: number, lon: number): Promise<AlertsResult> {
  const feed = await cached(`gmet-feed`, 5 * 60_000, async () => ({
    value: {
      ...parseCapFeed(await (await fetchUpstream(GMET_FEED, "application/rss+xml, application/xml")).text()),
      checkedAt: new Date().toISOString(),
    },
  }));
  const now = new Date();
  // Only recent items can still be in force; GMet warnings last hours to a few days.
  const recent = feed.items.filter(item => !item.pubDate || now.getTime() - Date.parse(item.pubDate) < 7 * 86_400_000).slice(0, ALERT_DOC_LIMIT);
  const documents = await Promise.all(recent.map(async item => {
    try { return parseCapAlert(await getAlertDocument(item.link), item.link, now, lat, lon); }
    catch { return null; }
  }));
  const active = documents.filter(alert => alert !== null);
  return { feedUpdatedAt: feed.updatedAt, checkedAt: feed.checkedAt, active: sortAlerts(active) };
}

async function settle<T>(task: () => Promise<T>, label: string): Promise<Section<T>> {
  try {
    return { ok: true, data: await task() };
  } catch (error) {
    console.error(`[weather] ${label} unavailable:`, error instanceof Error ? error.message : error);
    return { ok: false, error: `${label} is unavailable right now` };
  }
}

export async function getWeather(rawLat: number, rawLon: number): Promise<WeatherResponse> {
  const lat = roundCoord(rawLat);
  const lon = roundCoord(rawLon);
  const [forecast, history, alerts] = await Promise.all([
    settle(() => getForecast(lat, lon), "Forecast"),
    settle(() => getHistory(lat, lon), "Past weather"),
    settle(() => getAlerts(lat, lon), "Official alerts"),
  ]);
  return { place: { lat, lon }, forecast, history, alerts };
}

type NominatimResult = {
  name?: string; display_name?: string; lat?: string; lon?: string;
  address?: Record<string, string | undefined>;
};

export async function searchPlaces(query: string): Promise<WeatherPlace[]> {
  const q = query.trim().replace(/\s+/g, " ").slice(0, 80);
  return cached(`search:${q.toLowerCase()}`, 24 * 60 * 60_000, async () => {
    const params = new URLSearchParams({ q, format: "jsonv2", limit: "6", addressdetails: "1", "accept-language": "en", featureType: "settlement" });
    const results = await (await fetchUpstream(`https://nominatim.openstreetmap.org/search?${params}`, "application/json")).json() as NominatimResult[];
    const places = (Array.isArray(results) ? results : []).flatMap(result => {
      const lat = Number(result.lat);
      const lon = Number(result.lon);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) return [];
      const address = result.address ?? {};
      const name = result.name || result.display_name?.split(",")[0] || q;
      const detail = [address.state ?? address.region ?? address.county, address.country].filter(Boolean).join(", ");
      return [{ name, detail, lat: roundCoord(lat), lon: roundCoord(lon), countryCode: address.country_code }];
    });
    const unique = places.filter((place, index) =>
      places.findIndex(other => other.name === place.name && other.detail === place.detail) === index);
    return { value: unique };
  });
}
