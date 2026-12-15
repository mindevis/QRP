import { integer, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const accounts = pgTable("accounts", {
  license: text("license").primaryKey(),
  name: text("name").notNull(),
  fivemId: text("fivem_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const characters = pgTable("characters", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  license: text("license").notNull().references(() => accounts.license),
  name: text("name").notNull(),
  surname: text("surname").notNull(),
  level: integer("level").notNull().default(1),
  cash: integer("cash").notNull().default(0),
  bank: integer("bank").notNull().default(0),
  look: jsonb("look").notNull().default({}),
});
