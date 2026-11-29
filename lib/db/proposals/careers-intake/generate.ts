/**
 * Offline review generation only. No database client, credentials or execution.
 * This directory is deliberately outside the active migrations journal.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { generateDrizzleJson, generateMigration } from "drizzle-kit/api";
import * as active from "../../src/schema/index";
import * as proposed from "../../src/proposals/careers/index";

export const expectedTables = [
  "careers_cms_vacancies", "careers_intake_applications", "careers_intake_notes",
  "careers_intake_files", "careers_talent_memberships", "careers_talent_consent_events",
  "careers_intake_requests", "careers_intake_outbox",
].sort();

export function assertAdditiveSql(statements: readonly string[]) {
  const allowed = new Set(expectedTables);
  if (statements.length === 0) throw new Error("Expected a nonempty proposal.");
  for (const statement of statements) {
    const normalized = statement.trim();
    // Only creates and added FKs on the eight new tables. Never allow an
    // existing-table change, enum modification, DML, ownership or grants.
    const match =
      /^CREATE TABLE "(?:public"\.")?([^"]+)"\s*\(/i.exec(normalized) ??
      /^ALTER TABLE "(?:public"\.")?([^"]+)" ADD CONSTRAINT /i.exec(normalized) ??
      /^CREATE (?:UNIQUE )?INDEX "[^"]+" ON "(?:public"\.")?([^"]+)"/i.exec(normalized);
    if (!match || !allowed.has(match[1])) {
      throw new Error(`Out-of-scope SQL statement: ${normalized.slice(0, 120)}`);
    }
  }
}

export async function generateReview() {
  const before = generateDrizzleJson(active);
  const after = generateDrizzleJson({ ...active, ...proposed }, before.id);
  for (const [name, table] of Object.entries(before.tables)) {
    if (JSON.stringify(table) !== JSON.stringify(after.tables[name])) {
      throw new Error(`Existing table changed: ${name}`);
    }
  }
  for (const [name, value] of Object.entries(before.enums)) {
    if (JSON.stringify(value) !== JSON.stringify(after.enums[name])) {
      throw new Error(`Existing enum changed: ${name}`);
    }
  }
  const added = Object.keys(after.tables).filter(name => !(name in before.tables))
    .map(name => name.replace(/^public\./, "")).sort();
  if (JSON.stringify(added) !== JSON.stringify(expectedTables)) {
    throw new Error("Generated table set differs from the approved eight-table design.");
  }
  const statements = await generateMigration(before, after);
  assertAdditiveSql(statements);
  const sql = [
    "-- REVIEW ONLY: not registered with any migration runner. Do not execute without approval.",
    "BEGIN;",
    "SET LOCAL lock_timeout = '5s';",
    "SET LOCAL statement_timeout = '60s';",
    "SET LOCAL search_path TO public;",
    ...statements,
    "COMMIT;",
    "",
  ].join("\n");
  return { before, after, statements, sql };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { statements, sql } = await generateReview();
  const destination = new URL("./careers-intake.sql.proposed", import.meta.url);
  await fs.writeFile(destination, sql);
  const checksum = createHash("sha256").update(sql).digest("hex");
  console.log(JSON.stringify({
    file: fileURLToPath(destination),
    sha256: checksum,
    statementCount: statements.length,
    tables: expectedTables,
    databaseConnected: false,
    executed: false,
  }, null, 2));
}
