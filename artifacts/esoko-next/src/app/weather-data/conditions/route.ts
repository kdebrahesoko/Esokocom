import { getWeather } from "@/lib/weather/sources";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Lives outside /api, which belongs to Express. Read-only; only coordinates are accepted.
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const lat = Number(params.get("lat"));
  const lon = Number(params.get("lon"));
  if (!params.get("lat") || !params.get("lon") || !Number.isFinite(lat) || !Number.isFinite(lon)
    || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return Response.json({ error: "Provide lat and lon as decimal degrees." }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }
  const weather = await getWeather(lat, lon);
  const allOk = weather.forecast.ok && weather.history.ok && weather.alerts.ok;
  return Response.json(weather, {
    headers: { "Cache-Control": allOk ? "public, max-age=300, stale-while-revalidate=600" : "no-store" },
  });
}
