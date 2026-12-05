import type { AgronomyEntry } from "./agronomy";

/**
 * Reviewed agronomy answers for the website advisor.
 *
 * INTENTIONALLY EMPTY. Until agronomists approve entries, every crop question
 * receives a fixed "no reviewed advice yet" reply and no model call is made.
 *
 * Each entry must have:
 * - keywords: lowercase words or phrases that a visitor's question would contain;
 * - question and answer: the approved wording, served verbatim (not paraphrased);
 * - sourceId: an ID from knowledge.ts that supports the answer;
 * - reviewedBy and reviewedOn: the reviewing agronomist and date.
 *
 * Do not add advice that has not been reviewed. Pesticides, chemicals, doses,
 * animal health and crop diagnosis are escalated by agronomy.ts and must not be
 * answered here, even if an entry exists.
 */
export const APPROVED_AGRONOMY: AgronomyEntry[] = [];
