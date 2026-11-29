import { sql } from "drizzle-orm";
import { check, index, integer, pgTable, uuid, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { careersIntakeApplications } from "./applications";
import { careersTalentMemberships } from "./talent";
import { instant, timestamps } from "./shared";

export const careersIntakeRequests = pgTable("careers_intake_requests", {
  id: uuid("id").primaryKey(),
  ownerTokenHash: varchar("owner_token_hash", { length: 64 }).notNull(),
  requestHmac: varchar("request_hmac", { length: 64 }).notNull(),
  requestKind: varchar("request_kind", { length: 20 }).notNull(),
  state: varchar("state", { length: 20 }).notNull().default("processing"),
  applicationId: integer("application_id")
    .references(() => careersIntakeApplications.id, { onDelete: "restrict" }),
  membershipId: integer("membership_id")
    .references(() => careersTalentMemberships.id, { onDelete: "restrict" }),
  leaseExpiresAt: instant("lease_expires_at").notNull(),
  expiresAt: instant("expires_at").notNull(),
  ...timestamps(),
}, t => [
  check("careers_intake_request_owner", sql`${t.ownerTokenHash} ~ '^[0-9a-f]{64}$'`),
  check("careers_intake_request_hmac", sql`${t.requestHmac} ~ '^[0-9a-f]{64}$'`),
  check("careers_intake_request_kind", sql`${t.requestKind} IN ('vacancy', 'general', 'talent')`),
  check("careers_intake_request_state", sql`${t.state} IN ('processing', 'accepted', 'failed')`),
  check("careers_intake_request_result", sql`(
    (${t.state} <> 'accepted' AND num_nonnulls(${t.applicationId}, ${t.membershipId}) = 0)
    OR (${t.state} = 'accepted' AND (
      (${t.requestKind} IN ('vacancy', 'general') AND ${t.applicationId} IS NOT NULL AND ${t.membershipId} IS NULL)
      OR (${t.requestKind} = 'talent' AND ${t.applicationId} IS NULL AND ${t.membershipId} IS NOT NULL)
    )))`),
  index("careers_intake_request_recovery_idx").on(t.state, t.leaseExpiresAt),
]);
export const insertCareersIntakeRequestSchema = createInsertSchema(careersIntakeRequests);
export type CareersIntakeRequest = typeof careersIntakeRequests.$inferSelect;
export type NewCareersIntakeRequest = typeof careersIntakeRequests.$inferInsert;
