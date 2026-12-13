import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createChatHandler, createGuard, parseChatBody } from "../src/lib/assistant/service.ts";
import { createSpeakHandler, createTranscribeHandler } from "../src/lib/assistant/voice-routes.ts";
import {
  AI_DISCLOSURE, HANDOFF_PATTERN, LANGUAGE_RULES, MAX_AUDIO_BYTES, MAX_SPEECH_CHARS,
  isReplyLanguage, replyLanguageFromDetected, replyLanguageFromText,
} from "../src/lib/assistant/voice-config.ts";

const origin = "https://esoko.example";
const TRANSCRIBE = origin + "/esoko-next/assistant/transcribe/";
const SPEAK = origin + "/esoko-next/assistant/speak/";
const read = file => fs.readFileSync(new URL(`../src/${file}`, import.meta.url), "utf8");

/** Builds a real multipart request so the handler's parsing path is exercised. */
async function audioRequest(blob = new Blob([new Uint8Array(200)], { type: "audio/webm" }), headers = {}) {
  const form = new FormData();
  form.append("audio", blob, "question.webm");
  const encoded = new Response(form);
  const body = new Uint8Array(await encoded.arrayBuffer());
  return new Request(TRANSCRIBE, {
    method: "POST",
    headers: { origin, "content-type": encoded.headers.get("content-type"), "content-length": String(body.byteLength), ...headers },
    body,
  });
}

function jsonRequest(url, body, headers = {}) {
  return new Request(url, {
    method: "POST",
    headers: { origin, "content-type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function transcriber(result = { text: "What is DCaaS?", replyLanguage: "en" }) {
  const calls = [];
  const handler = createTranscribeHandler({
    transcribe: async (file, signal) => { calls.push(file); return typeof result === "function" ? result(file, signal) : result; },
  });
  return { handler, calls };
}

function speaker(synthesize = async () => new Uint8Array([1, 2, 3]).buffer) {
  const calls = [];
  const handler = createSpeakHandler({
    synthesize: async (text, signal) => { calls.push(text); return synthesize(text, signal); },
  });
  return { handler, calls };
}

/* ── Voice configuration ─────────────────────────────────────────────── */

test("reply language follows detected speech, with English as the fallback", () => {
  assert.equal(replyLanguageFromDetected("french"), "fr");
  assert.equal(replyLanguageFromDetected("  FRENCH "), "fr");
  assert.equal(replyLanguageFromDetected("english"), "en");
  assert.equal(replyLanguageFromDetected("spanish"), "en");
  assert.equal(replyLanguageFromDetected("swahili"), "en");
  assert.equal(replyLanguageFromDetected(undefined), "en");
  assert.equal(replyLanguageFromDetected(42), "en");
});

test("only reviewed voice languages are accepted", () => {
  assert.equal(isReplyLanguage("en"), true);
  assert.equal(isReplyLanguage("fr"), true);
  assert.equal(isReplyLanguage("de"), false);
  assert.equal(isReplyLanguage("EN"), false);
  assert.equal(isReplyLanguage(undefined), false);
});

test("AI disclosure and language rules exist for each voice language", () => {
  assert.match(AI_DISCLOSURE.en, /AI assistant/);
  assert.match(AI_DISCLOSURE.fr, /IA/);
  assert.match(LANGUAGE_RULES.en, /English/);
  assert.match(LANGUAGE_RULES.fr, /French/);
});

test("handoff requests are recognised in English and French, but ordinary questions are not", () => {
  assert.match("I want to talk to a person", HANDOFF_PATTERN);
  assert.match("Can I speak to someone real?", HANDOFF_PATTERN);
  assert.match("je veux parler à un humain", HANDOFF_PATTERN);
  assert.doesNotMatch("What is Data Collection as a Service?", HANDOFF_PATTERN);
  assert.doesNotMatch("Do you have a travel agent or estate agent partner?", HANDOFF_PATTERN);
  assert.doesNotMatch("Quels sont vos services de collecte de données ?", HANDOFF_PATTERN);
});

/* ── Chat: reply language ────────────────────────────────────────────── */

test("chat accepts an optional reply language and rejects anything else", () => {
  const messages = [{ role: "user", content: "Bonjour" }];
  assert.equal(parseChatBody({ messages, replyLanguage: "fr" }).replyLanguage, "fr");
  assert.equal(parseChatBody({ messages }).replyLanguage, undefined);
  assert.throws(() => parseChatBody({ messages, replyLanguage: "de" }), /English or French/);
  assert.throws(() => parseChatBody({ messages, model: "other" }), /valid message/);
});

test("chat passes the reply language to the provider as a trusted argument", async () => {
  const seen = [];
  const handler = createChatHandler({
    generate: async (_messages, _signal, replyLanguage) => {
      seen.push(replyLanguage);
      return { reply: "Esoko offers field data collection.", sourceIds: ["dcaas"] };
    },
  });
  const messages = [{ role: "user", content: "Bonjour" }];
  assert.equal((await handler(jsonRequest(SPEAK.replace("speak", "chat"), { messages, replyLanguage: "fr" }))).status, 200);
  assert.equal((await handler(jsonRequest(SPEAK.replace("speak", "chat"), { messages }))).status, 200);
  assert.deepEqual(seen, ["fr", undefined]);
});

/* ── Transcription (speech to text) ──────────────────────────────────── */

test("transcription returns text and the reply language for a valid recording", async () => {
  const { handler, calls } = transcriber({ text: "Où trouver les prix ?", replyLanguage: "fr" });
  const response = await handler(await audioRequest());
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store, max-age=0");
  assert.deepEqual(await response.json(), { text: "Où trouver les prix ?", replyLanguage: "fr" });
  assert.equal(calls.length, 1);
});

test("transcription never returns more than text and reply language", async () => {
  const { handler } = transcriber({ text: "hello", replyLanguage: "en", raw: "secret provider data" });
  const body = await (await handler(await audioRequest())).json();
  assert.deepEqual(Object.keys(body).sort(), ["replyLanguage", "text"]);
});

test("transcription rejects non-multipart requests before calling the provider", async () => {
  const { handler, calls } = transcriber();
  const response = await handler(jsonRequest(TRANSCRIBE, { messages: [] }));
  assert.equal(response.status, 415);
  assert.equal(calls.length, 0);
});

test("transcription rejects cross-origin requests before calling the provider", async () => {
  const { handler, calls } = transcriber();
  const response = await handler(await audioRequest(undefined, { origin: "https://attacker.invalid" }));
  assert.equal(response.status, 403);
  assert.equal(calls.length, 0);
});

test("transcription rejects non-audio files", async () => {
  const { handler, calls } = transcriber();
  const response = await handler(await audioRequest(new Blob(["<html>"], { type: "text/html" })));
  assert.equal(response.status, 415);
  assert.equal(calls.length, 0);
});

test("transcription rejects oversized recordings from the stated length and from the stream", async () => {
  const { handler, calls } = transcriber();
  const declared = await audioRequest(undefined, { "content-length": String(MAX_AUDIO_BYTES + 100_000) });
  assert.equal((await handler(declared)).status, 413);
  const large = await audioRequest(new Blob([new Uint8Array(MAX_AUDIO_BYTES + 1)], { type: "audio/webm" }));
  assert.equal((await handler(large)).status, 413);
  assert.equal(calls.length, 0);
});

test("transcription rejects a request without an audio field", async () => {
  const { handler, calls } = transcriber();
  const form = new FormData();
  form.append("other", "x");
  const encoded = new Response(form);
  const body = new Uint8Array(await encoded.arrayBuffer());
  const request = new Request(TRANSCRIBE, {
    method: "POST",
    headers: { origin, "content-type": encoded.headers.get("content-type"), "content-length": String(body.byteLength) },
    body,
  });
  assert.equal((await handler(request)).status, 400);
  assert.equal(calls.length, 0);
});

test("transcription rejects empty speech and over-long questions", async () => {
  const empty = transcriber({ text: "   ", replyLanguage: "en" });
  assert.equal((await empty.handler(await audioRequest())).status, 422);
  const long = transcriber({ text: "x".repeat(1501), replyLanguage: "en" });
  assert.equal((await long.handler(await audioRequest())).status, 422);
});

test("transcription failures return a generic message and no provider text", async () => {
  const { handler } = transcriber(() => { throw new Error("PRIVATE provider body"); });
  for (let i = 0; i < 3; i++) {
    const response = await handler(await audioRequest());
    assert.equal(response.status, 503);
    assert.doesNotMatch(await response.text(), /PRIVATE/);
  }
});

test("transcription is rate-limited per caller", async () => {
  const handler = createTranscribeHandler({
    transcribe: async () => ({ text: "hi", replyLanguage: "en" }),
    guard: createGuard(),
  });
  for (let i = 0; i < 20; i++) assert.equal((await handler(await audioRequest())).status, 200);
  const limited = await handler(await audioRequest());
  assert.equal(limited.status, 429);
  assert.equal(limited.headers.get("retry-after"), "600");
});

test("transcription rejects a GET request", async () => {
  const { handler } = transcriber();
  const response = await handler(new Request(TRANSCRIBE, { method: "GET", headers: { origin } }));
  assert.equal(response.status, 405);
  assert.equal(response.headers.get("allow"), "POST");
});

/* ── Speech output (text to speech) ──────────────────────────────────── */

test("text to speech returns MP3 audio with no-store caching", async () => {
  const { handler, calls } = speaker();
  const response = await handler(jsonRequest(SPEAK, { text: "Esoko offers data collection." }));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-type"), "audio/mpeg");
  assert.equal(response.headers.get("cache-control"), "no-store, max-age=0");
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.deepEqual(new Uint8Array(await response.arrayBuffer()), new Uint8Array([1, 2, 3]));
  assert.deepEqual(calls, ["Esoko offers data collection."]);
});

test("text to speech accepts a full-length French reply with accented characters", async () => {
  const { handler } = speaker();
  const reply = "é".repeat(MAX_SPEECH_CHARS);
  assert.equal((await handler(jsonRequest(SPEAK, { text: reply }))).status, 200);
});

test("text to speech accepts a full-length reply in multi-byte scripts", async () => {
  const { handler } = speaker();
  const reply = "字".repeat(MAX_SPEECH_CHARS);
  assert.equal((await handler(jsonRequest(SPEAK, { text: reply }))).status, 200);
});

for (const [name, body] of [
  ["empty text", { text: "   " }],
  ["missing text", {}],
  ["non-string text", { text: 12 }],
  ["over-length text", { text: "x".repeat(MAX_SPEECH_CHARS + 1) }],
  ["extra fields", { text: "hi", voice: "other" }],
  ["control characters", { text: "hello\u0000" }],
  ["array body", ["hi"]],
]) test(`text to speech rejects ${name} before calling the provider`, async () => {
  const { handler, calls } = speaker();
  assert.equal((await handler(jsonRequest(SPEAK, body))).status, 400);
  assert.equal(calls.length, 0);
});

test("text to speech rejects invalid JSON", async () => {
  const { handler, calls } = speaker();
  assert.equal((await handler(jsonRequest(SPEAK, "{"))).status, 400);
  assert.equal(calls.length, 0);
});

test("text to speech rejects cross-origin and wrong-format requests", async () => {
  const { handler, calls } = speaker();
  assert.equal((await handler(jsonRequest(SPEAK, { text: "hi" }, { origin: "https://attacker.invalid" }))).status, 403);
  const plain = new Request(SPEAK, { method: "POST", headers: { origin, "content-type": "text/plain" }, body: "hi" });
  assert.equal((await handler(plain)).status, 415);
  assert.equal(calls.length, 0);
});

test("text to speech failures return a generic message and no provider text", async () => {
  const { handler } = speaker(async () => { throw new Error("PRIVATE provider body"); });
  const response = await handler(jsonRequest(SPEAK, { text: "hi" }));
  assert.equal(response.status, 503);
  assert.doesNotMatch(await response.text(), /PRIVATE/);
});

test("text to speech is rate-limited per caller", async () => {
  const { handler } = speaker();
  for (let i = 0; i < 20; i++) assert.equal((await handler(jsonRequest(SPEAK, { text: "hi" }))).status, 200);
  assert.equal((await handler(jsonRequest(SPEAK, { text: "hi" }))).status, 429);
});

/* ── Source boundaries ───────────────────────────────────────────────── */

test("browser voice code stores nothing and exposes no provider or secret names", () => {
  const component = read("components/assistant/EsokoAssistant.tsx");
  const client = read("components/assistant/voice-client.ts");
  for (const source of [component, client]) {
    assert.doesNotMatch(source, /localStorage|sessionStorage|indexedDB|innerHTML|dangerouslySetInnerHTML/);
    assert.doesNotMatch(source, /openai|process\.env|API_KEY/i);
  }
  assert.match(client, /credentials: "same-origin"/);
  assert.match(client, /URL\.revokeObjectURL/);
  assert.match(client, /MAX_RECORDING_MS/);
});

test("voice controls expose their state to assistive technology", () => {
  const component = read("components/assistant/EsokoAssistant.tsx");
  assert.match(component, /aria-pressed=\{listening\}/);
  assert.match(component, /aria-pressed=\{readAloud\}/);
  assert.match(component, /Ask by voice/);
  assert.match(component, /Read replies aloud/);
  assert.match(component, /role="note"/);
});

test("microphone start is guarded against double clicks and late permission prompts", () => {
  const component = read("components/assistant/EsokoAssistant.tsx");
  assert.match(component, /startingRef\.current/);
  assert.match(component, /voiceSessionRef\.current \+= 1/);
  assert.match(component, /if \(session !== voiceSessionRef\.current\) \{\s*recording\.cancel\(\)/);
});

test("voice and speech routes stay outside the database and never read the delivery key", () => {
  const files = [
    "app/assistant/transcribe/route.ts",
    "app/assistant/speak/route.ts",
    "lib/assistant/voice-routes.ts",
    "lib/assistant/voice-service.ts",
    "lib/assistant/voice-config.ts",
    "lib/assistant/origins.ts",
  ];
  for (const file of files) {
    assert.doesNotMatch(read(file), /@workspace\/db|DATABASE_URL|migrate|delivery.key|node:fs|writeFile/i, file);
  }
  assert.match(read("lib/assistant/voice-service.ts"), /import "server-only"/);
  assert.doesNotMatch(read("lib/assistant/voice-config.ts"), /process\.env/);
});

test("reply language falls back to text detection when the transcription model omits language", () => {
  assert.equal(replyLanguageFromText("Bonjour, quels sont vos services ?"), "fr");
  assert.equal(replyLanguageFromText("Où trouver les prix agricoles ?"), "fr");
  assert.equal(replyLanguageFromText("What is Data Collection as a Service?"), "en");
  assert.equal(replyLanguageFromText("Data Collection as a Service provides services for farmers."), "en");
  assert.equal(replyLanguageFromText("Hello"), "en");
});

test("speech input cannot be persisted by the server: no file or storage writes", () => {
  const service = read("lib/assistant/voice-service.ts");
  assert.doesNotMatch(service, /fs\.|writeFile|createWriteStream|appendFile/);
  assert.match(service, /gpt-4o-mini-transcribe/);
  assert.match(service, /gpt-audio-mini/);
});
