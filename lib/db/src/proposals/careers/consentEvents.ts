import { sql } from "drizzle-orm";
import { check, index, integer, pgTable, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { careersTalentMemberships } from "./talent";
import { identity, instant } from "./shared";

export const careersTalentConsentEvents = pgTable("careers_talent_consent_events", {
  id: identity(),
  membershipId: integer("membership_id").notNull()
    .references(() => careersTalentMemberships.id, { onDelete: "restrict" }),
  event: varchar("event", { length: 30 }).notNull(),
  noticeVersion: varchar("notice_version", { length: 100 }).notNull(),
  occurredAt: instant("occurred_at").notNull().defaultNow(),
}, t => [
  check("careers_talent_event", sql`${t.event} IN ('opt_in', 'email_verified', 'withdrawal', 'expiry')`),
  check("careers_talent_event_notice", sql`length(btrim(${t.noticeVersion})) > 0`),
  index("careers_talent_events_member_time_idx").on(t.membershipId, t.occurredAt),
]);
export const insertCareersTalentConsentEventSchema = createInsertSchema(careersTalentConsentEvents);
export type CareersTalentConsentEvent = typeof careersTalentConsentEvents.$inferSelect;
export type NewCareersTalentConsentEvent = typeof careersTalentConsentEvents.$inferInsert;
