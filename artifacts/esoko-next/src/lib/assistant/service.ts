import { createHash, randomBytes } from "node:crypto";
import { resolveSources } from "./knowledge.ts";
import { isReplyLanguage, type ReplyLanguage } from "./voice-config.ts";

export type ChatMessage = { role: "user" | "assistant"; content: string };
export type Answer = { reply: string; sourceIds: string[] };
type Generate = (messages: ChatMessage[], signal: AbortSignal, replyLanguage?: ReplyLanguage) => Promise<Answer>;
const MAX_BYTES = 24_000;
const WINDOW = 10 * 60 * 1000;
const UNAVAILABLE = "The assistant is unavailable right now. Please use Contact or WhatsApp to reach Esoko.";

// No parameter property: Node's type stripping (used by the test runner) rejects them.
export class InputError extends Error {
  status: number;
  constructor(status: number, message: string) { super(message); this.status = status; }
}

/** No raw IPs, transcript storage, database access or unbounded map growth. */
export function createGuard(now = Date.now) {
  const salt = randomBytes(32);
  const callers = new Map<string, { count: number; until: number }>();
  let windowEnd = 0;
  let total = 0;
  let active = 0;
  return {
    enter(request: Request) {
      const time = now();
      if (time >= windowEnd) { total = 0; windowEnd = time + WINDOW; callers.clear(); }
      // This is an additional, best-effort proxy signal, not authenticated identity.
      // A global cap still applies if forwarded headers are absent or spoofed.
      const address = (request.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim().slice(0, 128);
      const key = createHash("sha256").update(salt).update(address).digest("hex");
      const entry = callers.get(key) || { count: 0, until: time + WINDOW };
      if (time >= entry.until) { entry.count = 0; entry.until = time + WINDOW; }
      if (entry.count >= 20 || total >= 60 || active >= 4 || (!callers.has(key) && callers.size >= 1000)) return false;
      entry.count++; total++; active++;
      callers.set(key, entry);
      return true;
    },
    leave() { active = Math.max(0, active - 1); },
  };
}

export function validateMessages(body: unknown): ChatMessage[] {
  if (!body || typeof body !== "object" || Array.isArray(body) ||
      Object.keys(body).some(key => key !== "messages")) throw new InputError(400, "Send a valid message.");
  const messages = (body as { messages?: unknown }).messages;
  if (!Array.isArray(messages) || !messages.length || messages.length > 12 || messages.length % 2 === 0) {
    throw new InputError(400, "Start a new conversation, then send your question.");
  }
  return messages.map((message, index) => {
    if (!message || typeof message !== "object" ||
        Object.keys(message).some(key => key !== "role" && key !== "content") ||
        message.role !== (index % 2 === 0 ? "user" : "assistant") ||
        typeof message.content !== "string" || !message.content.trim() ||
        message.content.length > 1500 ||
        /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(message.content)) {
      throw new InputError(400, "Use text messages of 1–1,500 characters in conversation order.");
    }
    return { role: message.role, content: message.content.trim() } as ChatMessage;
  });
}

/** Streams a request body and stops at `maxBytes`, whatever Content-Length claims. */
export async function readLimited(request: Request, signal: AbortSignal, maxBytes: number, tooLarge: string): Promise<Uint8Array> {
  const length = request.headers.get("content-length");
  if (length && (!/^\d+$/.test(length) || Number(length) > maxBytes)) {
    throw new InputError(413, tooLarge);
  }
  if (!request.body) throw new InputError(400, "Send a message.");
  const reader = request.body.getReader();
  const cancel = () => { void reader.cancel().catch(() => {}); };
  signal.addEventListener("abort", cancel, { once: true });
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      signal.throwIfAborted();
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        throw new InputError(413, tooLarge);
      }
      chunks.push(value);
    }
  } finally {
    signal.removeEventListener("abort", cancel);
    reader.releaseLock();
  }
  return Buffer.concat(chunks);
}

async function readBody(request: Request, signal: AbortSignal): Promise<unknown> {
  const bytes = await readLimited(request, signal, MAX_BYTES, "Your message is too large. Start a new conversation.");
  try { return JSON.parse(Buffer.from(bytes).toString("utf8")); }
  catch { throw new InputError(400, "Send valid JSON text."); }
}

/** Optional voice reply language; any other value fails closed. */
export function parseChatBody(body: unknown): { messages: ChatMessage[]; replyLanguage?: ReplyLanguage } {
  if (!body || typeof body !== "object" || Array.isArray(body) ||
      Object.keys(body).some(key => key !== "messages" && key !== "replyLanguage")) {
    throw new InputError(400, "Send a valid message.");
  }
  const { replyLanguage } = body as { replyLanguage?: unknown };
  if (replyLanguage !== undefined && !isReplyLanguage(replyLanguage)) {
    throw new InputError(400, "Choose English or French for voice replies.");
  }
  return { messages: validateMessages({ messages: (body as { messages?: unknown }).messages }), replyLanguage };
}

/** True only for same-origin or explicitly configured browser origins. */
export function checkOrigin(request: Request, allowedOrigins: string[] = []): boolean {
  const origin = request.headers.get("origin");
  const allowed = new Set([new URL(request.url).origin, ...allowedOrigins]);
  return !!origin && allowed.has(origin) && request.headers.get("sec-fetch-site") !== "cross-site";
}

export function json(body: unknown, status = 200, extra: Record<string, string> = {}) {
  return Response.json(body, { status, headers: {
    "Cache-Control": "no-store, max-age=0",
    "X-Content-Type-Options": "nosniff",
    ...extra,
  } });
}

/**
 * Injectable provider makes rejection/timeout tests completely network-free.
 * Origin checks reduce browser abuse, not direct-client impersonation.
 */
export function createChatHandler(options: {
  generate: Generate;
  allowedOrigins?: string[];
  guard?: ReturnType<typeof createGuard>;
}) {
  const guard = options.guard || createGuard();
  return async (request: Request) => {
    if (request.method !== "POST") return json({ error: "Use POST." }, 405, { Allow: "POST" });
    if (!checkOrigin(request, options.allowedOrigins)) {
      return json({ error: "Open the assistant on the Esoko website." }, 403);
    }
    if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
      return json({ error: "Use JSON text." }, 415);
    }
    if (!guard.enter(request)) return json({ error: "The assistant is busy. Please wait a few minutes or contact Esoko." }, 429, { "Retry-After": "600" });
    try {
      // Slow clients cannot hold a slot indefinitely. Cancellation also propagates
      // to the SDK; no retry loop runs after a visitor closes the chat.
      const signal = AbortSignal.any([request.signal, AbortSignal.timeout(35_000)]);
      const aborted = new Promise<never>((_, reject) => {
        if (signal.aborted) reject(new Error("Aborted"));
        else signal.addEventListener("abort", () => reject(new Error("Aborted")), { once: true });
      });
      const work = async () => {
        signal.throwIfAborted();
        const { messages, replyLanguage } = parseChatBody(await readBody(request, signal));
        signal.throwIfAborted();
        const answer = await options.generate(messages, signal, replyLanguage);
        if (!answer || typeof answer.reply !== "string" || !answer.reply.trim() ||
            answer.reply.length > 6000) throw new Error("Invalid assistant answer");
        return json({ reply: answer.reply.trim(), sources: resolveSources(answer.sourceIds) });
      };
      return await Promise.race([work(), aborted]);
    } catch (error) {
      if (error instanceof InputError) return json({ error: error.message }, error.status);
      // Log only sanitized metadata — never prompts, upstream response bodies, stack traces or credentials.
      const status = typeof (error as { status?: unknown })?.status === "number" ? (error as { status: number }).status : undefined;
      const code = typeof (error as { code?: unknown })?.code === "string" ? (error as { code: string }).code : undefined;
      const name = error instanceof Error ? error.name : "Error";
      console.error("[assistant/chat] provider failure", { name, status, code });
      return json({ error: UNAVAILABLE }, 503);
    } finally { guard.leave(); }
  };
}
