import { sql } from "drizzle-orm";
import { check, index, integer, pgTable, uniqueIndex, uuid, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { careersIntakeApplications } from "./applications";
import { instant, timestamps } from "./shared";

export const careersIntakeFiles = pgTable("careers_intake_files", {
  id: uuid("id").primaryKey(),
  ownerTokenHash: varchar("owner_token_hash", { length: 64 }).notNull(),
  applicationId: integer("application_id")
    .references(() => careersIntakeApplications.id, { onDelete: "restrict" }),
  purpose: varchar("purpose", { length: 20 }).notNull(),
  privateObjectKey: varchar("private_object_key", { length: 1024 }).notNull().unique(),
  originalFilename: varchar("original_filename", { length: 255 }).notNull(),
  validatedMime: varchar("validated_mime", { length: 150 }),
  byteSize: integer("byte_size"),
  sha256: varchar("sha256", { length: 64 }),
  validationStatus: varchar("validation_status", { length: 20 }).notNull().default("pending"),
  validatedAt: instant("validated_at"),
  lifecycle: varchar("lifecycle", { length: 20 }).notNull().default("reserved"),
  uploadExpiresAt: instant("upload_expires_at").notNull(),
  ...timestamps(),
}, t => [
  check("careers_intake_file_owner_hash", sql`${t.ownerTokenHash} ~ '^[0-9a-f]{64}$'`),
  check("careers_intake_file_purpose", sql`${t.purpose} IN ('cv', 'cover_letter')`),
  check("careers_intake_file_key", sql`length(btrim(${t.privateObjectKey})) > 0`),
  check("careers_intake_file_mime", sql`${t.validatedMime} IN (
    'application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')`),
  check("careers_intake_file_size", sql`${t.byteSize} BETWEEN 1 AND 5000000`),
  check("careers_intake_file_sha256", sql`${t.sha256} ~ '^[0-9a-f]{64}$'`),
  check("careers_intake_file_validation", sql`${t.validationStatus} IN ('pending', 'passed', 'rejected', 'error')`),
  check("careers_intake_file_lifecycle", sql`${t.lifecycle} IN ('reserved', 'uploaded', 'attached', 'cleanup_pending', 'deleted')`),
  check("careers_intake_file_target", sql`(${t.lifecycle} = 'attached') = (${t.applicationId} IS NOT NULL)`),
  check("careers_intake_file_validated", sql`${t.lifecycle} <> 'attached' OR (
    ${t.validationStatus} = 'passed' AND ${t.validatedAt} IS NOT NULL
    AND ${t.validatedMime} IS NOT NULL AND ${t.byteSize} IS NOT NULL AND ${t.sha256} IS NOT NULL)`),
  uniqueIndex("careers_intake_file_purpose_uq").on(t.applicationId, t.purpose)
    .where(sql`${t.applicationId} IS NOT NULL`),
  index("careers_intake_file_recovery_idx").on(t.lifecycle, t.uploadExpiresAt),
]);
export const insertCareersIntakeFileSchema = createInsertSchema(careersIntakeFiles);
export type CareersIntakeFile = typeof careersIntakeFiles.$inferSelect;
export type NewCareersIntakeFile = typeof careersIntakeFiles.$inferInsert;
