import { createTranscribeHandler } from "@/lib/assistant/voice-routes";
import { transcribeAudio } from "@/lib/assistant/voice-service";
import { assistantAllowedOrigins } from "@/lib/assistant/origins";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Speech-to-text for the website assistant. Outside /api, like the chat route.
export const POST = createTranscribeHandler({ transcribe: transcribeAudio, allowedOrigins: assistantAllowedOrigins });
export function GET() {
  return Response.json({ error: "Use POST." }, {
    status: 405, headers: { Allow: "POST", "Cache-Control": "no-store" },
  });
}
