import { createChatHandler } from "@/lib/assistant/service";
import { generateAnswer } from "@/lib/assistant/provider";
import { assistantAllowedOrigins } from "@/lib/assistant/origins";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// This route deliberately lives outside /api, which belongs to Express.
// No client-controlled host or target URL is used for provider requests.
export const POST = createChatHandler({ generate: generateAnswer, allowedOrigins: assistantAllowedOrigins });
export function GET() {
  return Response.json({ error: "Use POST." }, {
    status: 405, headers: { Allow: "POST", "Cache-Control": "no-store" },
  });
}
