import { sql } from "drizzle-orm";
import { check, index, integer, pgTable, uniqueIndex, uuid, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { careersIntakeApplications } from "./applications";
import { careersTalentMemberships } from "./talent";
import { instant, timestamps } from "./shared";

export const careersIntakeOutbox = pgTable("careers_intake_outbox", {
  id: uuid("id").primaryKey(),
  applicationId: integer("application_id")
    .references(() => careersIntakeApplications.id, { onDelete: "restrict" }),
  membershipId: integer("membership_id")
    .references(() => careersTalentMemberships.id, { onDelete: "restrict" }),
  notificationKind: varchar("notification_kind", { length: 30 }).notNull(),
  status: varchar("status", { length: 20 }).notNull().default("pending"),
  attempts: integer("attempts").notNull().default(0),
  nextAttemptAt: instant("next_attempt_at").notNull().defaultNow(),
  leaseToken: uuid("lease_token"),
  leaseExpiresAt: instant("lease_expires_at"),
  providerMessageId: varchar("provider_message_id", { length: 255 }),
  lastErrorCode: varchar("last_error_code", { length: 100 }),
  sentAt: instant("sent_at"),
  ...timestamps(),
}, t => [
  check("careers_intake_outbox_kind", sql`${t.notificationKind} IN ('hr_application_received', 'talent_verify_email')`),
  check("careers_intake_outbox_status", sql`${t.status} IN ('pending', 'sending', 'sent', 'dead', 'cancelled')`),
  check("careers_intake_outbox_attempts", sql`${t.attempts} >= 0`),
  check("careers_intake_outbox_target", sql`(
    (${t.notificationKind} = 'hr_application_received' AND ${t.applicationId} IS NOT NULL AND ${t.membershipId} IS NULL)
    OR (${t.notificationKind} = 'talent_verify_email' AND ${t.applicationId} IS NULL AND ${t.membershipId} IS NOT NULL))`),
  check("careers_intake_outbox_sent", sql`(${t.status} = 'sent') = (${t.sentAt} IS NOT NULL)`),
  check("careers_intake_outbox_lease", sql`${t.status} <> 'sending' OR (${t.leaseToken} IS NOT NULL AND ${t.leaseExpiresAt} IS NOT NULL)`),
  uniqueIndex("careers_intake_outbox_application_uq").on(t.applicationId, t.notificationKind)
    .where(sql`${t.applicationId} IS NOT NULL`),
  uniqueIndex("careers_intake_outbox_talent_uq").on(t.membershipId, t.notificationKind)
    .where(sql`${t.membershipId} IS NOT NULL`),
  index("careers_intake_outbox_due_idx").on(t.status, t.nextAttemptAt),
]);
export const insertCareersIntakeOutboxSchema = createInsertSchema(careersIntakeOutbox);
export type CareersIntakeOutbox = typeof careersIntakeOutbox.$inferSelect;
export type NewCareersIntakeOutbox = typeof careersIntakeOutbox.$inferInsert;
