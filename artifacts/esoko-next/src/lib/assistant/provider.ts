import "server-only";
import OpenAI from "openai";
import { AGRONOMY_CONTACT_SOURCE_ID, routeAgronomy } from "./agronomy";
import { KNOWLEDGE, SYSTEM_PROMPT } from "./knowledge";
import type { Answer, ChatMessage } from "./service";
import { LANGUAGE_RULES, type ReplyLanguage } from "./voice-config";

// Lazy construction keeps missing provider configuration out of application
// startup/build; the route fails closed with a helpful contact alternative.
let client: OpenAI | undefined;
export function getAssistantClient(): OpenAI {
  const apiKey = (
    process.env.AI_INTEGRATIONS_OPENAI_API_KEY ||
    process.env.OPENAI_API_KEY ||
    ""
  ).trim();
  const baseURL = (
    process.env.AI_INTEGRATIONS_OPENAI_BASE_URL ||
    process.env.OPENAI_BASE_URL ||
    "https://api.openai.com/v1"
  ).trim();
  if (!apiKey) throw new Error("Assistant not configured: missing OpenAI API key");
  client ??= new OpenAI({ baseURL, apiKey, timeout: 30_000, maxRetries: 1 });
  return client;
}

export async function generateAnswer(messages: ChatMessage[], signal: AbortSignal, replyLanguage?: ReplyLanguage): Promise<Answer> {
  // Agronomy is decided before any model call. Escalations and gaps get fixed
  // replies; approved answers are served verbatim. Only general questions reach the model.
  const route = routeAgronomy(messages[messages.length - 1]?.content ?? "");
  if (route.kind === "escalate" || route.kind === "unavailable") {
    return { reply: route.reply, sourceIds: [AGRONOMY_CONTACT_SOURCE_ID] };
  }
  if (route.kind === "answer") return { reply: route.entry.answer, sourceIds: [route.entry.sourceId] };
  // The language rule is trusted server text; visitor messages stay untrusted.
  const languageRule = replyLanguage ? [{ role: "system" as const, content: LANGUAGE_RULES[replyLanguage] }] : [];
  const response = await getAssistantClient().chat.completions.create({
    model: process.env.ESOKO_ASSISTANT_MODEL?.trim() || "gpt-5.4-mini",
    max_completion_tokens: 8192,
    messages: [{ role: "system", content: SYSTEM_PROMPT }, ...languageRule, ...messages],
    response_format: { type: "json_schema", json_schema: {
      name: "esoko_answer", strict: true, schema: {
        type: "object", additionalProperties: false,
        properties: {
          reply: { type: "string" },
          sourceIds: { type: "array", items: { type: "string", enum: KNOWLEDGE.map(s => s.id) }, minItems: 1, maxItems: 3 },
        },
        required: ["reply", "sourceIds"],
      },
    } },
  }, { signal });
  const choice = response.choices[0];
  if (choice?.finish_reason !== "stop" || choice.message.refusal || !choice.message.content) throw new Error("Incomplete answer");
  return JSON.parse(choice.message.content) as Answer;
}
