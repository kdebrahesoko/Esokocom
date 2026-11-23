import "server-only";
import OpenAI from "openai";
import { KNOWLEDGE, SYSTEM_PROMPT } from "./knowledge";
import type { Answer, ChatMessage } from "./service";

// Lazy construction keeps missing provider configuration out of application
// startup/build; the route fails closed with a helpful contact alternative.
let client: OpenAI | undefined;
export async function generateAnswer(messages: ChatMessage[], signal: AbortSignal): Promise<Answer> {
  const baseURL = process.env.AI_INTEGRATIONS_OPENAI_BASE_URL;
  const apiKey = process.env.AI_INTEGRATIONS_OPENAI_API_KEY;
  if (!baseURL || !apiKey) throw new Error("Assistant not configured");
  client ??= new OpenAI({ baseURL, apiKey, timeout: 30_000, maxRetries: 1 });
  const response = await client.chat.completions.create({
    model: "gpt-5.4-mini",
    max_completion_tokens: 8192,
    messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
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
