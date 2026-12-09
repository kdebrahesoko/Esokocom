import test from "node:test";
import assert from "node:assert/strict";
import { access } from "node:fs/promises";
import { LEARN_CATEGORIES, LEARN_MATERIALS, getLearnMaterialBySlug } from "../src/data/learn-materials.ts";

test("Esoko Learning Hub includes all three supplied agricultural programmes and multi-category coverage", () => {
  assert.ok(LEARN_MATERIALS.length >= 6);
  assert.ok(LEARN_CATEGORIES.length >= 5);
  for (const slug of [
    "complete-broiler-poultry-farming-plan-ghana",
    "complete-pig-farming-learning-programme-ghana",
    "full-layer-poultry-farm-setup-plan",
  ]) {
    const item = getLearnMaterialBySlug(slug);
    assert.ok(item, `Missing supplied programme: ${slug}`);
    assert.ok(item.sections.length >= 4, `${slug} should have structured sections`);
    assert.ok(item.safetyNote.length > 20, `${slug} should include a safety note`);
  }
});

test("Every learning material has an existing local WebP image and descriptive alt text", async () => {
  for (const item of LEARN_MATERIALS) {
    assert.ok(item.image.startsWith("/esoko-next/site-assets/"), `${item.slug}: image must use site-assets`);
    assert.ok(item.image.endsWith(".webp"), `${item.slug}: image must be WebP`);
    assert.ok(item.imageAlt.trim().length > 10, `${item.slug}: descriptive alt text required`);
    const relative = item.image.replace("/esoko-next/", "");
    await access(new URL(`../public/${relative}`, import.meta.url));
  }
});
