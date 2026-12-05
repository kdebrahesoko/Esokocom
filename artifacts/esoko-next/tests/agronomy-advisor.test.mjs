import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { routeAgronomy, AGRONOMY_CONTACT_SOURCE_ID, ESCALATION_REPLY, UNAVAILABLE_REPLY } from "../src/lib/assistant/agronomy.ts";
import { APPROVED_AGRONOMY } from "../src/lib/assistant/agronomy-content.ts";
import { KNOWLEDGE, resolveSources } from "../src/lib/assistant/knowledge.ts";

const fixture = [{
  id: "maize-planting",
  keywords: ["maize", "planting"],
  question: "When should I plant maize?",
  answer: "Approved fixture answer.",
  sourceId: "dcaas",
  reviewedBy: "Test reviewer",
  reviewedOn: "2026-01-01",
}];

test("general website questions never enter the agronomy path", () => {
  assert.equal(routeAgronomy("What is DCaaS?").kind, "general");
  assert.equal(routeAgronomy("What is the price of the marketplace?").kind, "general");
  assert.equal(routeAgronomy("Do you help farmers?").kind, "general");
});

test("crop questions with no reviewed entry get the fixed reply, not a model answer", () => {
  const route = routeAgronomy("When should I plant maize?", []);
  assert.equal(route.kind, "unavailable");
  assert.equal(route.reply, UNAVAILABLE_REPLY);
});

test("pesticides, doses, animal health and diagnosis are always escalated", () => {
  for (const question of [
    "What pesticide dose should I use on maize?",
    "My goats are sick, which vaccine should I give?",
    "Can you diagnose this leaf problem on my cassava?",
    "How much herbicide per acre for rice?",
    "What chemical should I spray on tomatoes?",
  ]) {
    const route = routeAgronomy(question, fixture);
    assert.equal(route.kind, "escalate", question);
    assert.equal(route.reply, ESCALATION_REPLY);
  }
});

test("escalation wins over an approved entry that matches the same words", () => {
  const route = routeAgronomy("maize planting pesticide dose", fixture);
  assert.equal(route.kind, "escalate");
});

test("an approved entry is served verbatim when its keywords match", () => {
  const route = routeAgronomy("When should I start planting maize this season?", fixture);
  assert.equal(route.kind, "answer");
  assert.equal(route.entry.answer, "Approved fixture answer.");
});

test("keywords match whole words only, so 'price' does not trigger 'rice'", () => {
  assert.equal(routeAgronomy("What is the price of the marketplace?", fixture).kind, "general");
});

test("the escalation and unavailable replies point to the existing contact source", () => {
  assert.ok(KNOWLEDGE.some(source => source.id === AGRONOMY_CONTACT_SOURCE_ID));
  assert.equal(resolveSources([AGRONOMY_CONTACT_SOURCE_ID]).length, 1);
});

test("approved agronomy entries are complete and cite real sources", () => {
  const ids = new Set(KNOWLEDGE.map(source => source.id));
  assert.equal(new Set(APPROVED_AGRONOMY.map(entry => entry.id)).size, APPROVED_AGRONOMY.length);
  for (const entry of APPROVED_AGRONOMY) {
    assert.ok(entry.keywords.length >= 1, entry.id);
    assert.ok(entry.question.trim() && entry.answer.trim(), entry.id);
    assert.ok(ids.has(entry.sourceId), entry.id);
    assert.ok(entry.reviewedBy.trim(), entry.id);
    assert.match(entry.reviewedOn, /^\d{4}-\d{2}-\d{2}$/, entry.id);
    assert.equal(routeAgronomy(entry.question).kind === "escalate", false, `${entry.id} must not be escalated`);
  }
});

test("the provider decides agronomy before any model call", () => {
  const provider = fs.readFileSync(new URL("../src/lib/assistant/provider.ts", import.meta.url), "utf8");
  const routing = provider.indexOf("routeAgronomy(");
  assert.ok(routing > 0);
  assert.ok(routing < provider.indexOf("getAssistantClient().chat.completions.create"));
  assert.match(provider, /route\.kind === "escalate" \|\| route\.kind === "unavailable"/);
});
