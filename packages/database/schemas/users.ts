import { relations } from "drizzle-orm";
import { boolean, index, pgTable, text, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

import { forms } from "./forms";

export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: varchar("name", { length: 120 }).notNull(),
    email: varchar("email", { length: 255 }).notNull().unique(),
    password: text("password"),
    image: text("image"),
    provider: varchar("provider", { length: 40 }).notNull().default("google"),
    emailVerified: boolean("email_verified").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    emailIdx: index("users_email_idx").on(table.email),
  }),
);

export const usersRelations = relations(users, ({ many }) => ({
  forms: many(forms),
}));

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
