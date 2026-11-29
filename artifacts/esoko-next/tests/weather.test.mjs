import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parseMetForecast, parsePowerHistory, parseCapFeed, parseCapAlert, polygonContains, sortAlerts } from "../src/lib/weather/parse.ts";
import { WEATHER_PRESETS, DEFAULT_WEATHER_PLACE } from "../src/lib/weather/locations.ts";

const read = file => readFile(new URL(file, import.meta.url), "utf8");

/** Hourly steps for the first two days, then 6-hourly, like MET Norway's "complete" product. */
function metFixture(startIso) {
  const start = Date.parse(startIso);
  const series = [];
  for (let h = 0; h < 10 * 24; h += (h < 48 ? 1 : 6)) {
    const time = new Date(start + h * 3_600_000);
    const hour = time.getUTCHours();
    const temperature = 22 + 12 * Math.sin(((hour - 8) / 24) * 2 * Math.PI);
    const step = { time: time.toISOString().replace(".000", ""), data: { instant: { details: { air_temperature: temperature, relative_humidity: 50, wind_speed: 2, wind_from_direction: 45 } } } };
    if (h < 48) step.data.next_1_hours = { summary: { symbol_code: "clearsky_day" }, details: { precipitation_amount: 0.5 } };
    if (hour % 6 === 0) step.data.next_6_hours = { summary: { symbol_code: hour === 18 ? "clearsky_night" : "rain" }, details: { air_temperature_max: 30, air_temperature_min: 21, precipitation_amount: 1.2 } };
    series.push(step);
  }
  return { properties: { meta: { updated_at: startIso }, timeseries: series } };
}

test("forecast: current values come from the step nearest now and units are converted", () => {
  const result = parseMetForecast(metFixture("2026-11-29T14:00:00Z"), -0.84, new Date("2026-11-29T14:20:00Z"));
  assert.equal(result.current.time, "2026-11-29T14:00:00Z");
  assert.equal(result.current.windKmh, 7); // 2 m/s
  assert.equal(result.current.rainNextHourMm, 0.5);
  assert.equal(result.days.length, 7);
  assert.equal(result.days[0].date, "2026-11-29");
});

test("forecast: today's partial day never reports a high below the current temperature", () => {
  const result = parseMetForecast(metFixture("2026-11-29T12:00:00Z"), -0.84, new Date("2026-11-29T14:00:00Z"));
  assert.ok(result.days[0].maxC >= result.current.temperatureC);
  assert.ok(result.days.every(day => day.minC <= day.maxC));
  assert.ok(result.days.slice(1).every(day => day.symbol && !day.symbol.endsWith("_night")), "full days prefer daytime summaries");
});

test("forecast: malformed responses are rejected rather than shown as zeros", () => {
  assert.throws(() => parseMetForecast({}, 0, new Date()));
  assert.throws(() => parseMetForecast({ properties: { timeseries: [{ time: "2026-11-29T14:00:00Z", data: {} }] } }, 0, new Date()));
});

test("history: fill values (-999) are skipped and the latest 7 complete days are kept", () => {
  const dates = Array.from({ length: 12 }, (_, i) => `202611${String(14 + i).padStart(2, "0")}`);
  const series = (fn) => Object.fromEntries(dates.map((d, i) => [d, i >= 9 ? -999 : fn(i)]));
  const result = parsePowerHistory({
    header: { fill_value: -999 },
    properties: { parameter: { T2M_MAX: series(i => 33 + i / 10), T2M_MIN: series(() => 21), PRECTOTCORR: series(i => i), WS2M: series(() => 2.5), RH2M: series(() => 70.4) } },
  });
  assert.equal(result.days.length, 7);
  assert.equal(result.days[0].date, "2026-11-16");
  assert.equal(result.days.at(-1).date, "2026-11-22");
  assert.equal(result.days.at(-1).windKmh, 9);
  assert.equal(result.days.at(-1).humidityPct, 70);
  assert.throws(() => parsePowerHistory({ properties: {} }));
});

const feed = `<?xml version="1.0"?><rss version="2.0"><channel><title>Latest alerts from Ghana Meteorological Agency</title>
<copyright>public domain</copyright><lastBuildDate>Thu, 12 Nov 2026 13:32:00 +0000</lastBuildDate>
<item><title>Storm &amp; rain</title><link>https://www.meteo.gov.gh/api/cap/a.xml</link><pubDate>Thu, 12 Nov 2026 13:32:00 +0000</pubDate></item>
<item><title>Spoofed</title><link>https://example.com/cap/b.xml</link><pubDate>Thu, 12 Nov 2026 13:32:00 +0000</pubDate></item>
</channel></rss>`;

const square = "5.5,-0.3 5.5,-0.1 5.7,-0.1 5.7,-0.3 5.5,-0.3";
const cap = ({ status = "Actual", expires = "2026-11-12T19:00:00+00:00", msgType = "Alert" } = {}) => `<?xml version="1.0"?>
<cap:alert xmlns:cap="urn:oasis:names:tc:emergency:cap:1.2"><cap:identifier>urn:oid:test.1</cap:identifier><cap:sent>2026-11-12T13:32:00-00:00</cap:sent>
<cap:status>${status}</cap:status><cap:msgType>${msgType}</cap:msgType><cap:scope>Public</cap:scope><cap:info><cap:event>Thunderstorms/Squall lines</cap:event>
<cap:urgency>Expected</cap:urgency><cap:severity>Moderate</cap:severity><cap:expires>${expires}</cap:expires><cap:headline>THUNDER AND RAIN</cap:headline>
<cap:description>Rain over Greater Accra.</cap:description><cap:instruction>Avoid sheltering under trees.</cap:instruction>
<cap:web>https://www.meteo.gov.gh/alerts/thunder/</cap:web><cap:area><cap:areaDesc>Greater Accra</cap:areaDesc><cap:polygon>${square}</cap:polygon></cap:area></cap:info></cap:alert>`;

test("alerts: only GMet links are read from the official feed", () => {
  const parsed = parseCapFeed(feed);
  assert.deepEqual(parsed.items.map(item => item.title), ["Storm & rain"]);
  assert.equal(parsed.updatedAt, "2026-11-12T13:32:00.000Z");
  assert.throws(() => parseCapFeed("<html>maintenance</html>"));
});

test("alerts: active official alerts are kept as issued; expired, test and cancelled messages are dropped", () => {
  const during = new Date("2026-11-12T15:00:00Z");
  const alert = parseCapAlert(cap(), "https://www.meteo.gov.gh/api/cap/a.xml", during, 5.6, -0.19);
  assert.equal(alert.headline, "THUNDER AND RAIN");
  assert.equal(alert.instruction, "Avoid sheltering under trees.");
  assert.deepEqual(alert.areas, ["Greater Accra"]);
  assert.equal(alert.coversLocation, true);
  assert.equal(alert.url, "https://www.meteo.gov.gh/alerts/thunder/");
  assert.equal(parseCapAlert(cap(), "u", during, 9.4, -0.84).coversLocation, false);
  assert.equal(parseCapAlert(cap(), "u", new Date("2026-11-12T19:00:01Z"), 5.6, -0.19), null);
  assert.equal(parseCapAlert(cap({ status: "Exercise" }), "u", during, 5.6, -0.19), null);
  assert.equal(parseCapAlert(cap({ msgType: "Cancel" }), "u", during, 5.6, -0.19), null);
  assert.equal(parseCapAlert("<html/>", "u", during, 5.6, -0.19), null);
});

test("alerts: polygon test and ordering put alerts covering the chosen place first", () => {
  assert.equal(polygonContains(square, 5.6, -0.2), true);
  assert.equal(polygonContains(square, 5.8, -0.2), false);
  const base = { description: "", instruction: "", areas: [], onset: null, expires: null, url: "", event: "", urgency: "", headline: "" };
  const sorted = sortAlerts([
    { ...base, id: "a", severity: "Severe", sent: "2026-11-12T10:00:00Z", coversLocation: false },
    { ...base, id: "b", severity: "Minor", sent: "2026-11-12T09:00:00Z", coversLocation: true },
    { ...base, id: "c", severity: "Extreme", sent: "2026-11-12T08:00:00Z", coversLocation: false },
  ]);
  assert.deepEqual(sorted.map(a => a.id), ["b", "c", "a"]);
});

test("locations: the default and every preset are valid Ghana farming-area coordinates", () => {
  assert.equal(DEFAULT_WEATHER_PLACE.name, "Tamale");
  for (const place of WEATHER_PRESETS) {
    assert.equal(place.countryCode, "gh");
    assert.ok(place.lat > 4.5 && place.lat < 11.2 && place.lon > -3.3 && place.lon < 1.2, place.name);
  }
});

test("warnings are only ever official GMet content, never derived from the forecast", async () => {
  const alerts = await read("../src/components/weather/OfficialAlerts.tsx");
  const dashboard = await read("../src/components/weather/WeatherDashboard.tsx");
  assert.doesNotMatch(alerts, /ForecastResult|DailyWeather|threshold|maxC|rainMm|windKmh/);
  assert.doesNotMatch(dashboard, /heavy rain alert|extreme heat|dry spell/i);
  assert.match(alerts, /No active warnings from GMet/);
  assert.match(alerts, /couldn&apos;t reach the Ghana Meteorological Agency/);
});

test("weather data routes stay outside /api and the language proxy, and the page is linked in navigation", async () => {
  const proxy = await read("../src/proxy.ts");
  const sources = await read("../src/lib/weather/sources.ts");
  const navbar = await read("../src/components/site/Navbar.tsx");
  const footer = await read("../src/components/site/Footer.tsx");
  const links = await read("../src/lib/site-links.ts");
  assert.match(proxy, /weather-data\//);
  assert.match(sources, /User-Agent/);
  assert.match(sources, /api\.met\.no/);
  assert.match(sources, /www\.meteo\.gov\.gh\/api\/cap\/rss\.xml/);
  assert.match(navbar, /label: 'Weather'[^\n]*href: '\/weather'/);
  assert.match(footer, /label: 'Weather', href: '\/weather'/);
  assert.match(links, /"\/weather"\]/);
});
