import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { generateDrizzleJson } from "drizzle-kit/api";
import { PgDialect, getTableConfig } from "drizzle-orm/pg-core";
import * as proposed from "../../src/proposals/careers/index";
import { assertAdditiveSql, expectedTables, generateReview } from "./generate";

const review = await generateReview();
const dialect = new PgDialect();
const config = (table: Parameters<typeof getTableConfig>[0]) => getTableConfig(table);
const checks = (table: Parameters<typeof getTableConfig>[0]) =>
  config(table).checks.map(c => dialect.sqlToQuery(c.value).sql).join("\n");

test("exactly the approved eight tables are additive; all existing tables and enums are unchanged", () => {
  assert.deepEqual(Object.keys(review.after.tables).filter(n => !(n in review.before.tables))
    .map(n => n.replace(/^public\./, "")).sort(), expectedTables);
  assert.deepEqual(review.after.enums, review.before.enums);
  for (const [name, table] of Object.entries(review.before.tables)) {
    assert.deepEqual(review.after.tables[name], table);
  }
});

test("the on-disk migration candidate exactly matches offline generation", async () => {
  assert.equal(await fs.readFile(new URL("./careers-intake.sql.proposed", import.meta.url), "utf8"), review.sql);
  assert.match(review.sql, /^-- REVIEW ONLY:/);
  assert.match(review.sql, /\nBEGIN;\n/);
  assert.match(review.sql, /\nCOMMIT;\n$/);
});

test("the safety gate rejects destructive, existing-table, enum, owner and data changes", () => {
  for (const statement of [
    'DROP TABLE "jobs";', 'TRUNCATE TABLE "applications";',
    'ALTER TABLE "jobs" ADD CONSTRAINT "bad" CHECK (true);',
    'ALTER TABLE "careers_intake_files" DROP COLUMN "purpose";',
    'ALTER TYPE "application_stage" ADD VALUE \'Test\';',
    'UPDATE "users" SET "name" = \'changed\';',
    'INSERT INTO "jobs" DEFAULT VALUES;',
    'ALTER TABLE "careers_intake_notes" OWNER TO other;',
    'GRANT ALL ON "careers_intake_notes" TO public;',
  ]) assert.throws(() => assertAdditiveSql([statement]));
});

test("new definitions are not activated through schema exports, config or migration journal", async () => {
  const source = new URL("../../src/", import.meta.url);
  for (const file of ["schema/index.ts", "index.ts"]) {
    const content = await fs.readFile(new URL(file, source), "utf8");
    assert.doesNotMatch(content, /proposals|careersCmsVacancies|careersIntakeApplications/);
  }
  const drizzle = await fs.readFile(new URL("../../drizzle.config.ts", import.meta.url), "utf8");
  assert.doesNotMatch(drizzle, /proposals/);
  const journal = JSON.parse(await fs.readFile(new URL("../../migrations/meta/_journal.json", import.meta.url), "utf8"));
  assert.deepEqual(journal.entries.map((e: { tag: string }) => e.tag),
    ["0000_organic_venom", "0001_careers_upgrade", "0002_resources_cms"]);
});

test("registry identity is unique; optional external link does not block native role intake", () => {
  const table = config(proposed.careersCmsVacancies);
  const identity = table.uniqueConstraints.find(u => u.name === "careers_cms_source_identity_uq")!;
  assert.deepEqual(identity.columns.map(c => c.name), ["source_workspace", "source_environment", "cms_entry_id"]);
  assert.equal(proposed.careersCmsVacancies.externalApplicationUrl.notNull, false);
  assert.equal(proposed.careersCmsVacancies.intakeSuspended.default, false);
  assert.equal(table.foreignKeys.length, 0, "CMS roles do not guess existing HR job mappings");
});

test("vacancy/general applications have distinct target constraints and no legacy-job FK", () => {
  const table = config(proposed.careersIntakeApplications);
  assert.match(checks(proposed.careersIntakeApplications), /vacancy_snapshot.*is not null/i);
  assert.match(checks(proposed.careersIntakeApplications), /general.*vacancy_id.*is null/is);
  assert.deepEqual(table.foreignKeys.map(f => f.reference().foreignTable),
    [proposed.careersCmsVacancies]);
  assert.equal(proposed.careersIntakeApplications.stage.default, "New");
});

test("files require actual validation metadata, limit each file to 5 MB, and never claim a malware scan", () => {
  const predicates = checks(proposed.careersIntakeFiles);
  assert.match(predicates, /BETWEEN 1 AND 5000000/i);
  assert.match(predicates, /application\/pdf/);
  assert.match(predicates, /officedocument\.wordprocessingml\.document/);
  assert.match(predicates, /validation_status.*'passed'/s);
  assert.match(predicates, /validated_at.*IS NOT NULL/i);
  assert.match(predicates, /lifecycle.*'attached'.*application_id.*IS NOT NULL/is);
  assert.doesNotMatch(review.sql, /scan_status|scan_completed_at|'clean'/);
  const unique = config(proposed.careersIntakeFiles).indexes.find(i => i.config.name === "careers_intake_file_purpose_uq");
  assert.ok(unique?.config.unique);
  assert.ok(unique?.config.where);
});

test("application and file FK deletion is restricted; staff deletion clears only note authorship", () => {
  for (const table of [proposed.careersIntakeApplications, proposed.careersIntakeFiles,
    proposed.careersIntakeRequests, proposed.careersIntakeOutbox, proposed.careersTalentConsentEvents]) {
    assert.ok(config(table).foreignKeys.every(f => f.onDelete === "restrict"));
  }
  const keys = config(proposed.careersIntakeNotes).foreignKeys;
  assert.equal(keys.find(f => f.reference().columns[0].name === "author_id")?.onDelete, "set null");
  assert.equal(keys.find(f => f.reference().columns[0].name === "application_id")?.onDelete, "restrict");
});

test("talent opt-in requires verification and unique live membership without inferred consent", () => {
  const predicates = checks(proposed.careersTalentMemberships);
  assert.match(predicates, /active.*email_verified_at.*IS NOT NULL/is);
  assert.match(predicates, /withdrawn.*withdrawn_at.*IS NOT NULL/is);
  assert.equal(proposed.careersTalentMemberships.status.default, "pending");
  assert.equal(config(proposed.careersTalentMemberships).indexes[0].config.unique, true);
});

test("idempotency stores hashes and enforces a single result matching the request category", () => {
  const predicates = checks(proposed.careersIntakeRequests);
  assert.match(predicates, /num_nonnulls/);
  assert.match(predicates, /vacancy.*general/s);
  assert.match(predicates, /talent.*application_id.*IS NULL/is);
  assert.equal(proposed.careersIntakeRequests.ownerTokenHash.notNull, true);
  assert.equal(proposed.careersIntakeRequests.requestHmac.notNull, true);
});

test("outbox has mutually exclusive notification targets and retry lease/sent-state constraints", () => {
  const predicates = checks(proposed.careersIntakeOutbox);
  assert.match(predicates, /hr_application_received.*membership_id.*IS NULL/is);
  assert.match(predicates, /talent_verify_email.*application_id.*IS NULL/is);
  assert.match(predicates, /sending.*lease_token.*IS NOT NULL/is);
  assert.match(predicates, /sent.*sent_at.*IS NOT NULL/is);
  assert.equal(config(proposed.careersIntakeOutbox).indexes.filter(i => i.config.unique).length, 2);
});

test("generated table definitions match approved SQL column sets and key type constraints", async () => {
  const document = await fs.readFile(new URL("../../../../docs/proposals/careers-hybrid-intake-review.md", import.meta.url), "utf8");
  const sql = document.split("```sql\n")[1].split("```")[0];
  const tables = [...sql.matchAll(/CREATE TABLE public\.(\w+) \(([\s\S]*?)\n\);/g)];
  assert.deepEqual(tables.map(t => t[1]).sort(), expectedTables);
  const snapshot = generateDrizzleJson(proposed);
  for (const [, name, body] of tables) {
    const definitions = [...body.matchAll(/^  ([a-z][a-z_0-9]+) (integer|uuid|varchar\(\d+\)|timestamptz|jsonb|text|boolean|public\.application_stage)([^\n]*)/gm)];
    const columns = definitions.map(m => m[1]).sort();
    const actual = snapshot.tables[`public.${name}`];
    assert.deepEqual(Object.keys(actual.columns).sort(), columns, name);
    for (const [, column, type, tail] of definitions) {
      const expectedType = type === "timestamptz" ? "timestamp with time zone"
        : type.replace(/^public\./, "");
      assert.equal(actual.columns[column].type, expectedType, `${name}.${column} type`);
      assert.equal(actual.columns[column].notNull, /NOT NULL|PRIMARY KEY/.test(tail),
        `${name}.${column} nullability`);
    }
  }
});

test("historical migration SQL and journal retain their recorded SHA-256 digests", async () => {
  const baseline = JSON.parse(await fs.readFile(new URL("./history-baseline.json", import.meta.url), "utf8"));
  for (const [file, hash] of Object.entries(baseline)) {
    const bytes = await fs.readFile(path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../migrations", file));
    assert.equal(createHash("sha256").update(bytes).digest("hex"), hash, file);
  }
});
