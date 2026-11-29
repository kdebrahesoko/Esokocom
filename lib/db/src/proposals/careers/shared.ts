/**
 * Review-only schema helpers. Not public input validation, an active schema
 * export, a database client, or permission to execute a migration.
 */
import { integer, timestamp } from "drizzle-orm/pg-core";

export const identity = () => integer("id").generatedByDefaultAsIdentity().primaryKey();
export const instant = (name: string) => timestamp(name, { withTimezone: true });
export const timestamps = () => ({
  createdAt: instant("created_at").notNull().defaultNow(),
  updatedAt: instant("updated_at").notNull().defaultNow(),
});
