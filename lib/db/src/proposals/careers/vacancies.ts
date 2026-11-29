import { sql } from "drizzle-orm";
import { boolean, check, pgTable, unique, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { identity, instant, timestamps } from "./shared";

export const careersCmsVacancies = pgTable("careers_cms_vacancies", {
  id: identity(),
  sourceWorkspace: varchar("source_workspace", { length: 100 }).notNull(),
  sourceEnvironment: varchar("source_environment", { length: 100 }).notNull(),
  cmsEntryId: varchar("cms_entry_id", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 200 }).notNull(),
  title: varchar("title", { length: 300 }).notNull(),
  location: varchar("location", { length: 300 }),
  employmentType: varchar("employment_type", { length: 100 }),
  externalApplicationUrl: varchar("external_application_url", { length: 2048 }),
  publishedAt: instant("published_at").notNull(),
  closingAt: instant("closing_at"),
  intakeSuspended: boolean("intake_suspended").notNull().default(false),
  sourceCheckedAt: instant("source_checked_at").notNull(),
  ...timestamps(),
}, t => [
  unique("careers_cms_source_identity_uq").on(t.sourceWorkspace, t.sourceEnvironment, t.cmsEntryId),
  check("careers_cms_workspace_nonempty", sql`length(btrim(${t.sourceWorkspace})) > 0`),
  check("careers_cms_environment_nonempty", sql`length(btrim(${t.sourceEnvironment})) > 0`),
  check("careers_cms_entry_nonempty", sql`length(btrim(${t.cmsEntryId})) > 0`),
  check("careers_cms_slug_nonempty", sql`length(btrim(${t.slug})) > 0`),
  check("careers_cms_title_nonempty", sql`length(btrim(${t.title})) > 0`),
]);
export const insertCareersCmsVacancySchema = createInsertSchema(careersCmsVacancies);
export type CareersCmsVacancy = typeof careersCmsVacancies.$inferSelect;
export type NewCareersCmsVacancy = typeof careersCmsVacancies.$inferInsert;
