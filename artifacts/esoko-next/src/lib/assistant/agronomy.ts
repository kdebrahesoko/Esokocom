import { APPROVED_AGRONOMY } from "./agronomy-content.ts";

/**
 * Website agronomic advisor routing. Pure and dependency-free so it can be
 * tested without the provider. Runs before any model call.
 *
 * Crop questions are answered only from reviewed entries, verbatim. Anything
 * about pesticides, chemicals, doses, animal health or diagnosing a problem is
 * escalated to a person. The model is never asked to give agronomic advice.
 */
export type AgronomyEntry = {
  id: string;
  keywords: string[];
  question: string;
  answer: string;
  sourceId: string;
  reviewedBy: string;
  reviewedOn: string;
};

export type AgronomyRoute =
  | { kind: "general" }
  | { kind: "escalate"; reply: string }
  | { kind: "unavailable"; reply: string }
  | { kind: "answer"; entry: AgronomyEntry };

/** Must be an ID in knowledge.ts; the contact page is the human route. */
export const AGRONOMY_CONTACT_SOURCE_ID = "contact";

export const ESCALATION_REPLY =
  "Questions about pesticides, chemicals, doses, animal health or diagnosing a crop problem need a qualified agronomist or your local extension officer. I can't advise on those here. Please use the Contact link or WhatsApp to reach Esoko, or speak to your local extension officer.";

export const UNAVAILABLE_REPLY =
  "I don't have reviewed advice on that crop question yet, so I won't guess. Please speak to your local extension officer, or use the Contact link or WhatsApp to reach Esoko.";

// Crop and farming terms that make a question agronomic.
const CROP_TERMS = /\b(crops?|maize|corn|cassava|cocoa|rice|soybeans?|tomatoes?|planting|fertili[sz]ers?|manure|pests?|weeds?|soil|seedlings?|harvest(?:ing)?|yields?|leaf|leaves|irrigation|livestock|poultry|goats?|cattle|animals?)\b/i;
// Terms that are always escalated, whatever else the question says.
const STRICT_ESCALATION = /\b(pesticides?|herbicides?|fungicides?|insecticides?|chemicals?|vaccines?|vaccinations?|vaccinat\w*|antibiotics?|diagnos\w*)\b/i;
// Terms escalated only when the question is also about crops or animals.
const CONTEXT_ESCALATION = /\b(doses?|dosage|sprays?|spraying|mix(?:ing)?|rates?|disease|symptoms?|treatments?|sick|dying)\b/i;

function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function routeAgronomy(question: string, entries: readonly AgronomyEntry[] = APPROVED_AGRONOMY): AgronomyRoute {
  const crop = CROP_TERMS.test(question);
  if (STRICT_ESCALATION.test(question) || (crop && CONTEXT_ESCALATION.test(question))) {
    return { kind: "escalate", reply: ESCALATION_REPLY };
  }
  if (!crop) return { kind: "general" };
  const ranked = entries
    .map(entry => ({
      entry,
      score: entry.keywords.filter(keyword => new RegExp(`\\b${escapeRegExp(keyword)}\\b`, "i").test(question)).length,
    }))
    .filter(match => match.score > 0)
    .sort((a, b) => b.score - a.score);
  if (!ranked.length) return { kind: "unavailable", reply: UNAVAILABLE_REPLY };
  return { kind: "answer", entry: ranked[0].entry };
}
