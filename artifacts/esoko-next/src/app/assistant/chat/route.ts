import { createChatHandler } from "@/lib/assistant/service";
import { generateAnswer } from "@/lib/assistant/provider";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// This route deliberately lives outside /api, which belongs to Express.
// No client-controlled host or target URL is used for provider requests.
const allowedOrigins = [
  process.env.ESOKO_PUBLIC_SITE_URL,
  process.env.NODE_ENV === "development" && process.env.REPLIT_DEV_DOMAIN
    ? `https://${process.env.REPLIT_DEV_DOMAIN}` : undefined,
].flatMap(value => {
  if (!value) return [];
  try { return [new URL(value).origin]; } catch { return []; }
});

export const POST = createChatHandler({ generate: generateAnswer, allowedOrigins });
export function GET() {
  return Response.json({ error: "Use POST." }, {
    status: 405, headers: { Allow: "POST", "Cache-Control": "no-store" },
  });
}
