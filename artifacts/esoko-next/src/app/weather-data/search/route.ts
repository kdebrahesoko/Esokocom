import { searchPlaces } from "@/lib/weather/sources";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Town search for the Weather page. Submitted searches only (no type-ahead), per OpenStreetMap's usage policy. */
export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 2 || q.length > 80) {
    return Response.json({ error: "Enter between 2 and 80 characters." }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }
  try {
    const places = await searchPlaces(q);
    return Response.json({ places }, { headers: { "Cache-Control": "public, max-age=3600" } });
  } catch (error) {
    console.error("[weather] place search unavailable:", error instanceof Error ? error.message : error);
    return Response.json({ error: "Place search is unavailable right now." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
