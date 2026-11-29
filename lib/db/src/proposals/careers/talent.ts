import { sql } from "drizzle-orm";
import { check, pgTable, uniqueIndex, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { identity, instant, timestamps } from "./shared";

export const careersTalentMemberships = pgTable("careers_talent_memberships", {
  id: identity(),
  name: varchar("name", { length: 150 }).notNull(),
  email: varchar("email", { length: 254 }).notNull(),
  roleInterests: varchar("role_interests", { length: 1000 }),
  status: varchar("status", { length: 20 }).notNull().default("pending"),
  consentVersion: varchar("consent_version", { length: 100 }).notNull(),
  optedInAt: instant("opted_in_at").notNull(),
  emailVerifiedAt: instant("email_verified_at"),
  withdrawnAt: instant("withdrawn_at"),
  verificationTokenHash: varchar("verification_token_hash", { length: 64 }),
  verificationExpiresAt: instant("verification_expires_at"),
  ...timestamps(),
}, t => [
  check("careers_talent_name", sql`length(btrim(${t.name})) >= 2`),
  check("careers_talent_email", sql`length(btrim(${t.email})) > 0`),
  check("careers_talent_status", sql`${t.status} IN ('pending', 'active', 'withdrawn', 'expired')`),
  check("careers_talent_notice", sql`length(btrim(${t.consentVersion})) > 0`),
  check("careers_talent_token_hash", sql`${t.verificationTokenHash} ~ '^[0-9a-f]{64}$'`),
  check("careers_talent_verified", sql`${t.status} <> 'active' OR ${t.emailVerifiedAt} IS NOT NULL`),
  check("careers_talent_withdrawal", sql`(${t.status} = 'withdrawn') = (${t.withdrawnAt} IS NOT NULL)`),
  uniqueIndex("careers_talent_live_email_uq").on(sql`lower(${t.email})`)
    .where(sql`${t.status} IN ('pending', 'active')`),
]);
export const insertCareersTalentMembershipSchema = createInsertSchema(careersTalentMemberships);
export type CareersTalentMembership = typeof careersTalentMemberships.$inferSelect;
export type NewCareersTalentMembership = typeof careersTalentMemberships.$inferInsert;
