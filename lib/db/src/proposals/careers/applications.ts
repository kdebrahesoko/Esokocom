import { sql } from "drizzle-orm";
import { check, index, integer, jsonb, pgTable, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { applicationStageEnum } from "../../schema/careers";
import { careersCmsVacancies } from "./vacancies";
import { identity, instant, timestamps } from "./shared";

export const careersIntakeApplications = pgTable("careers_intake_applications", {
  id: identity(),
  kind: varchar("kind", { length: 20 }).notNull(),
  vacancyId: integer("vacancy_id").references(() => careersCmsVacancies.id, { onDelete: "restrict" }),
  vacancySnapshot: jsonb("vacancy_snapshot"),
  name: varchar("name", { length: 150 }).notNull(),
  email: varchar("email", { length: 254 }).notNull(),
  phone: varchar("phone", { length: 32 }).notNull(),
  city: varchar("city", { length: 150 }).notNull(),
  countryCode: varchar("country_code", { length: 2 }).notNull(),
  portfolioUrl: varchar("portfolio_url", { length: 2048 }),
  roleInterests: varchar("role_interests", { length: 1000 }),
  coverLetter: varchar("cover_letter", { length: 10000 }),
  stage: applicationStageEnum("stage").notNull().default("New"),
  privacyNoticeVersion: varchar("privacy_notice_version", { length: 100 }).notNull(),
  privacyAcknowledgedAt: instant("privacy_acknowledged_at").notNull(),
  ...timestamps(),
}, t => [
  check("careers_intake_kind", sql`${t.kind} IN ('vacancy', 'general')`),
  check("careers_intake_name", sql`length(btrim(${t.name})) >= 2`),
  check("careers_intake_email", sql`length(btrim(${t.email})) > 0`),
  check("careers_intake_phone", sql`length(btrim(${t.phone})) > 0`),
  check("careers_intake_city", sql`length(btrim(${t.city})) > 0`),
  check("careers_intake_country", sql`${t.countryCode} ~ '^[A-Z]{2}$'`),
  check("careers_intake_notice", sql`length(btrim(${t.privacyNoticeVersion})) > 0`),
  check("careers_intake_role_target", sql`(
    (${t.kind} = 'vacancy' AND ${t.vacancyId} IS NOT NULL
      AND ${t.vacancySnapshot} IS NOT NULL AND jsonb_typeof(${t.vacancySnapshot}) = 'object')
    OR (${t.kind} = 'general' AND ${t.vacancyId} IS NULL AND ${t.vacancySnapshot} IS NULL)
  )`),
  index("careers_intake_stage_created_idx").on(t.stage, t.createdAt),
  index("careers_intake_vacancy_idx").on(t.vacancyId),
]);
export const insertCareersIntakeApplicationSchema = createInsertSchema(careersIntakeApplications);
export type CareersIntakeApplication = typeof careersIntakeApplications.$inferSelect;
export type NewCareersIntakeApplication = typeof careersIntakeApplications.$inferInsert;
