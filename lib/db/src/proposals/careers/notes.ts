import { sql } from "drizzle-orm";
import { check, integer, pgTable, text } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { usersTable } from "../../schema/auth";
import { careersIntakeApplications } from "./applications";
import { identity, instant } from "./shared";

export const careersIntakeNotes = pgTable("careers_intake_notes", {
  id: identity(),
  applicationId: integer("application_id").notNull()
    .references(() => careersIntakeApplications.id, { onDelete: "restrict" }),
  authorId: integer("author_id").references(() => usersTable.id, { onDelete: "set null" }),
  body: text("body").notNull(),
  createdAt: instant("created_at").notNull().defaultNow(),
}, t => [check("careers_intake_note_body", sql`length(btrim(${t.body})) BETWEEN 1 AND 10000`)]);
export const insertCareersIntakeNoteSchema = createInsertSchema(careersIntakeNotes);
export type CareersIntakeNote = typeof careersIntakeNotes.$inferSelect;
export type NewCareersIntakeNote = typeof careersIntakeNotes.$inferInsert;
