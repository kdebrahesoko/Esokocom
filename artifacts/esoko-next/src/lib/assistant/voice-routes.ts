/**
 * HTTP handlers for voice input (speech-to-text) and spoken replies (text-to-speech).
 * Dependencies are injected so tests run without network access. Do not import
 * the provider or voice-service modules here at runtime; they are server-only.
 */
import { checkOrigin, createGuard, InputError, json, readLimited } from "./service.ts";
import { MAX_AUDIO_BYTES, MAX_SPEECH_CHARS } from "./voice-config.ts";
import type { Transcription } from "./voice-service";

const AUDIO_TYPES = new Set(["audio/webm", "audio/ogg", "audio/mp4", "audio/mpeg", "audio/wav", "audio/x-wav"]);
const MAX_QUESTION_CHARS = 1500;
const DEADLINE_MS = 35_000;
const BUSY = "Voice is busy right now. Please wait a few minutes, type your question, or contact Esoko.";
const UNAVAILABLE = "Voice is unavailable right now. Please type your question, or use Contact or WhatsApp.";

type Guard = ReturnType<typeof createGuard>;
type Options = { allowedOrigins?: string[]; guard?: Guard };

function gate(request: Request, options: Options, contentType: string): Response | null {
  if (!checkOrigin(request, options.allowedOrigins)) {
    return json({ error: "Open the assistant on the Esoko website." }, 403);
  }
  const type = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (type !== contentType) return json({ error: "Send the request in the required format." }, 415);
  return null;
}

function failure(error: unknown, fallback: string, route: string): Response {
  if (error instanceof InputError) return json({ error: error.message }, error.status);
  // Log only sanitized metadata — never expose provider messages, stack traces or credentials.
  const status = typeof (error as { status?: unknown })?.status === "number" ? (error as { status: number }).status : undefined;
  const code = typeof (error as { code?: unknown })?.code === "string" ? (error as { code: string }).code : undefined;
  const name = error instanceof Error ? error.name : "Error";
  console.error(`[assistant/${route}] provider failure`, { name, status, code });
  return json({ error: fallback }, 503);
}

export function createTranscribeHandler(options: Options & {
  transcribe: (file: File, signal: AbortSignal) => Promise<Transcription>;
}) {
  const guard = options.guard || createGuard();
  return async (request: Request) => {
    if (request.method !== "POST") return json({ error: "Use POST." }, 405, { Allow: "POST" });
    const rejected = gate(request, options, "multipart/form-data");
    if (rejected) return rejected;
    if (!guard.enter(request)) return json({ error: BUSY }, 429, { "Retry-After": "600" });
    try {
      const signal = AbortSignal.any([request.signal, AbortSignal.timeout(DEADLINE_MS)]);
      // Allow for multipart framing around the audio bytes.
      const raw = await readLimited(request, signal, MAX_AUDIO_BYTES + 65_536,
        "That recording is too large. Keep questions under one minute.");
      let form: FormData;
      try {
        form = await new Response(new Uint8Array(raw), {
          headers: { "content-type": request.headers.get("content-type") || "" },
        }).formData();
      } catch {
        throw new InputError(400, "Send a short audio recording.");
      }
      const audio = form.get("audio");
      if (!(audio instanceof File) || audio.size === 0) throw new InputError(400, "Send a short audio recording.");
      if (audio.size > MAX_AUDIO_BYTES) {
        throw new InputError(413, "That recording is too large. Keep questions under one minute.");
      }
      const base = audio.type.split(";")[0].trim().toLowerCase();
      if (!AUDIO_TYPES.has(base)) throw new InputError(415, "Use a browser recording format such as WebM, MP4 or Ogg.");
      signal.throwIfAborted();
      const result = await options.transcribe(audio, signal);
      const text = (result.text ?? "").trim();
      if (!text) throw new InputError(422, "I could not hear a question. Try again, or type it instead.");
      if (text.length > MAX_QUESTION_CHARS) {
        throw new InputError(422, "That question is too long. Please ask a shorter question.");
      }
      return json({ text, replyLanguage: result.replyLanguage });
    } catch (error) {
      return failure(error, UNAVAILABLE, "transcribe");
    } finally {
      guard.leave();
    }
  };
}

export function createSpeakHandler(options: Options & {
  synthesize: (text: string, signal: AbortSignal) => Promise<ArrayBuffer>;
}) {
  const guard = options.guard || createGuard();
  return async (request: Request) => {
    if (request.method !== "POST") return json({ error: "Use POST." }, 405, { Allow: "POST" });
    const rejected = gate(request, options, "application/json");
    if (rejected) return rejected;
    if (!guard.enter(request)) return json({ error: BUSY }, 429, { "Retry-After": "600" });
    try {
      const signal = AbortSignal.any([request.signal, AbortSignal.timeout(DEADLINE_MS)]);
      // UTF-8 can use up to four bytes per character, plus JSON framing.
      const bytes = await readLimited(request, signal, MAX_SPEECH_CHARS * 4 + 256, "That text is too long to read aloud.");
      let body: unknown;
      try { body = JSON.parse(Buffer.from(bytes).toString("utf8")); }
      catch { throw new InputError(400, "Send valid JSON text."); }
      if (!body || typeof body !== "object" || Array.isArray(body) || Object.keys(body).some(key => key !== "text")) {
        throw new InputError(400, "Send text to read aloud.");
      }
      const text = (body as { text?: unknown }).text;
      if (typeof text !== "string" || !text.trim() || text.length > MAX_SPEECH_CHARS ||
          /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(text)) {
        throw new InputError(400, `Send 1 to ${MAX_SPEECH_CHARS.toLocaleString("en-US")} characters of text.`);
      }
      signal.throwIfAborted();
      const audio = await options.synthesize(text.trim(), signal);
      return new Response(audio, {
        status: 200,
        headers: {
          "Content-Type": "audio/mpeg",
          "Cache-Control": "no-store, max-age=0",
          "X-Content-Type-Options": "nosniff",
        },
      });
    } catch (error) {
      return failure(error, "Read-aloud is unavailable right now. The text reply is still shown.", "speak");
    } finally {
      guard.leave();
    }
  };
}
