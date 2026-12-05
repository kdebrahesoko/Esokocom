/**
 * Machine-translates missing strings into a DRAFT catalog for human review.
 * Only French is allowed: Twi, Ewe and Hausa await translation by Esoko staff
 * and must not be machine-translated.
 *
 * Usage (from artifacts/esoko-next):
 *   node scripts/i18n/extract.mjs && node scripts/i18n/translate-draft.mjs fr
 * Existing translations are kept; only new English strings are sent.
 * Uses the Replit AI Integrations OpenAI proxy (AI_INTEGRATIONS_OPENAI_* env vars).
 */
import fs from "node:fs";
import path from "node:path";
import OpenAI from "openai";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const locale = process.argv[2];
const ALLOWED = { fr: "French" };
if (!ALLOWED[locale]) {
  console.error(`Machine drafts are only allowed for: ${Object.keys(ALLOWED).join(", ")}. Local languages are translated by Esoko staff.`);
  process.exit(1);
}

const extracted = JSON.parse(fs.readFileSync(path.join(ROOT, "translations", "extracted.json"), "utf8"));
const ordered = [...new Set([...extracted.siteWide.strings, ...Object.values(extracted.pages).flatMap(p => p.strings)])];
const catalogPath = path.join(ROOT, "src", "i18n", "messages", `${locale}.json`);
const catalog = fs.existsSync(catalogPath) ? JSON.parse(fs.readFileSync(catalogPath, "utf8")) : {};
const missing = ordered.filter(s => !(s in catalog));
console.log(`${ordered.length} strings, ${missing.length} to translate`);

const client = new OpenAI({ apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY, baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL });
const SYSTEM = `You translate website text for Esoko, an agricultural technology company in Ghana serving farmers, agribusinesses, NGOs and governments across Africa, into ${ALLOWED[locale]} as used by francophone West African institutions and international NGOs.
Rules:
- Formal register (vous). Clear, plain language; many readers use ${ALLOWED[locale]} as a second language.
- Keep unchanged: the brand Esoko; product names Insyt, Survey, Messaging, Content, Marketplace, DCaaS, AI Hub, Esoko Marketplace, Mobile Platform, Esoko Farmer Terminal; names of people, organisations, programmes, ministries, places, awards and events; email addresses, phone numbers, URLs.
- Keep numbers, units, currency amounts, punctuation style and capitalisation pattern (titles stay short). Keep leading/trailing punctuation such as ":".
- Each item is an independent UI fragment (heading, button, label, sentence or part of a sentence). Translate it so it reads naturally on its own.
- If an item is not human-readable text (code, a CSS class, an identifier) or is only a proper name, return it unchanged.
Return JSON: {"t": [translations in the same order and count as the input]}.`;

async function translateBatch(batch, attempt = 1) {
  try {
    const response = await client.chat.completions.create({
      model: "gpt-5.6-terra",
      max_completion_tokens: 8192,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM },
        { role: "user", content: JSON.stringify({ items: batch }) },
      ],
    });
    const parsed = JSON.parse(response.choices[0]?.message?.content ?? "{}");
    if (!Array.isArray(parsed.t) || parsed.t.length !== batch.length || parsed.t.some(t => typeof t !== "string")) throw new Error("Malformed response");
    return parsed.t;
  } catch (error) {
    if (attempt >= 5) throw error;
    await new Promise(r => setTimeout(r, 1000 * 2 ** attempt));
    return translateBatch(batch, attempt + 1);
  }
}

const BATCH = 40;
const batches = [];
for (let i = 0; i < missing.length; i += BATCH) batches.push(missing.slice(i, i + BATCH));
let done = 0;
async function worker() {
  while (batches.length) {
    const batch = batches.shift();
    const result = await translateBatch(batch);
    batch.forEach((english, i) => { catalog[english] = result[i].trim() === english ? "" : result[i]; });
    done += batch.length;
    console.log(`translated ${done}/${missing.length}`);
  }
}
await Promise.all(Array.from({ length: 4 }, worker));

// Stable order: extraction order first, then any retired entries kept for reference.
const out = {};
for (const s of ordered) if (s in catalog) out[s] = catalog[s];
for (const [k, v] of Object.entries(catalog)) if (!(k in out)) out[k] = v;
fs.writeFileSync(catalogPath, JSON.stringify(out, null, 2) + "\n");
console.log(`wrote ${catalogPath}`);
