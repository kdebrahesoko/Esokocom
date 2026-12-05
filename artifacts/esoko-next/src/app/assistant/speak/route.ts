import { createSpeakHandler } from "@/lib/assistant/voice-routes";
import { synthesizeSpeech } from "@/lib/assistant/voice-service";
import { assistantAllowedOrigins } from "@/lib/assistant/origins";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Text-to-speech for assistant replies. Outside /api, like the chat route.
export const POST = createSpeakHandler({ synthesize: synthesizeSpeech, allowedOrigins: assistantAllowedOrigins });
export function GET() {
  return Response.json({ error: "Use POST." }, {
    status: 405, headers: { Allow: "POST", "Cache-Control": "no-store" },
  });
}
